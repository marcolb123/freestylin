import { once } from 'node:events';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from './server.js';
import { Prompt } from './prompt-model.js';

const { User, JournalEntry } = mongoose.models;
const userId = new mongoose.Types.ObjectId();
const promptId = new mongoose.Types.ObjectId().toString();
const secret = 'test-only-freestylin-signing-key';
let server;
let url;

beforeAll(async () => {
  vi.stubEnv('JWT_SECRET', secret);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(() => {
  vi.spyOn(User, 'findById').mockResolvedValue({ _id: userId, isAdmin: false });
});

afterEach(() => vi.restoreAllMocks());

afterAll(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  vi.unstubAllEnvs();
});

function request(path, { authenticated = true, body, method } = {}) {
  const headers = {};
  if (authenticated) headers.Authorization = `Bearer ${jwt.sign({ userId }, secret)}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(url + path, {
    headers,
    method: method ?? (body === undefined ? 'GET' : 'POST'),
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

describe('prompt moderation', () => {
  it('sets submission metadata on the server', async () => {
    vi.spyOn(Prompt.prototype, 'save').mockImplementation(async function () {
      await this.validate();
      return this;
    });
    const response = await request('/api/prompts', {
      body: { label: 'Bounce', description: 'Practise the rhythm', status: 'approved', likes: 5, views: 9 }
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: 'pending', likes: 0, views: 0, submittedBy: userId.toString()
    });
  });

  it('reserves moderation changes for administrators', async () => {
    const update = vi.spyOn(Prompt, 'findByIdAndUpdate');
    const response = await request(`/api/prompts/${promptId}`, {
      method: 'PUT', body: { status: 'approved' }
    });
    expect(response.status).toBe(403);
    expect(update).not.toHaveBeenCalled();
  });

  it.each(['like', 'view'])('scopes the public %s update to approved prompts', async action => {
    const update = vi.spyOn(Prompt, 'findOneAndUpdate').mockResolvedValue(null);
    const response = await request(`/api/prompts/${promptId}/${action}`, {
      authenticated: false, method: 'POST'
    });
    expect(response.status).toBe(404);
    expect(update.mock.calls[0][0]).toEqual({ _id: promptId, status: 'approved' });
  });

  it('allows favourites only for approved prompts and adds them atomically', async () => {
    const exists = vi.spyOn(Prompt, 'exists').mockResolvedValue({ _id: promptId });
    const update = vi.spyOn(User, 'findByIdAndUpdate').mockResolvedValue({ favoritePrompts: [promptId] });
    const response = await request(`/api/users/${userId}/favorites/${promptId}`, { method: 'POST' });
    expect(response.status).toBe(200);
    expect(exists).toHaveBeenCalledWith({ _id: promptId, status: 'approved' });
    expect(update.mock.calls[0][1]).toEqual({ $addToSet: { favoritePrompts: promptId } });
  });
});

describe('journal and authentication validation', () => {
  it('rejects dates that are not calendar dates', async () => {
    const response = await request('/api/journal', { body: { date: '2026-02-30', notes: 'Practice' } });
    expect(response.status).toBe(400);
  });

  it('unsets a cleared energy rating and filters populated prompt references', async () => {
    const populate = vi.fn().mockResolvedValue({ date: '2026-11-19', prompts: [] });
    const update = vi.spyOn(JournalEntry, 'findOneAndUpdate').mockReturnValue({ populate });
    const response = await request('/api/journal', {
      body: { date: '2026-11-19', notes: 'Practice', energy: null }
    });
    expect(response.status).toBe(200);
    expect(update.mock.calls[0][1]).toHaveProperty('$unset.energy', 1);
    expect(update.mock.calls[0][2]).toHaveProperty('runValidators', true);
    expect(populate).toHaveBeenCalledWith(expect.objectContaining({ match: { status: 'approved' } }));
  });

  it('rejects registration with an empty password', async () => {
    const save = vi.spyOn(User.prototype, 'save');
    const response = await request('/api/auth/register', {
      authenticated: false,
      body: { username: 'Dancer', email: 'dancer@example.com', password: '' }
    });
    expect(response.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });
});

describe('own prompts', () => {
  it('keeps a private prompt out of the review queue', async () => {
    vi.spyOn(Prompt.prototype, 'save').mockImplementation(async function () {
      await this.validate();
      return this;
    });
    const response = await request('/api/prompts', {
      body: { label: 'Slow jack', description: 'Jack at half time', style: 'House', visibility: 'private' }
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: 'private', style: 'House', submittedBy: userId.toString() });
  });

  it('rejects an unknown visibility', async () => {
    const response = await request('/api/prompts', {
      body: { label: 'Slow jack', description: 'Jack at half time', visibility: 'public' }
    });
    expect(response.status).toBe(400);
  });

  it('serves only current styles in the public list', async () => {
    const query = { sort: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(), populate: vi.fn().mockResolvedValue([]) };
    const find = vi.spyOn(Prompt, 'find').mockReturnValue(query);
    const response = await request('/api/prompts', { authenticated: false });
    expect(response.status).toBe(200);
    expect(find.mock.calls[0][0]).toEqual({ status: 'approved', style: { $in: ['Hip-Hop', 'Krump', 'House', 'Waacking'] } });
  });
});

describe('get inspired videos', () => {
  const { InspirationVideo } = mongoose.models;

  it('reserves adding videos for administrators', async () => {
    const response = await request('/api/videos', { body: { url: 'https://youtu.be/AG74EpfwVuE', style: 'Waacking' } });
    expect(response.status).toBe(403);
  });

  it('stores the title YouTube reports for a pasted link', async () => {
    User.findById.mockResolvedValue({ _id: userId, isAdmin: true });
    vi.spyOn(InspirationVideo, 'exists').mockResolvedValue(null);
    const create = vi.spyOn(InspirationVideo, 'create').mockImplementation(async doc => doc);
    const original = app.locals.youtubeDetails;
    app.locals.youtubeDetails = vi.fn().mockResolvedValue({ title: 'Final battle', author: 'Jam channel' });
    try {
      const response = await request('/api/videos', {
        body: { url: 'https://www.youtube.com/watch?v=AG74EpfwVuE&t=30s', style: 'Waacking' }
      });
      expect(response.status).toBe(201);
      expect(app.locals.youtubeDetails).toHaveBeenCalledWith('AG74EpfwVuE');
      expect(create.mock.calls[0][0]).toMatchObject({ videoId: 'AG74EpfwVuE', style: 'Waacking', title: 'Final battle', author: 'Jam channel' });
    } finally {
      app.locals.youtubeDetails = original;
    }
  });

  it('rejects links that are not YouTube videos', async () => {
    User.findById.mockResolvedValue({ _id: userId, isAdmin: true });
    const response = await request('/api/videos', { body: { url: 'https://example.com/watch?v=AG74EpfwVuE', style: 'House' } });
    expect(response.status).toBe(400);
  });
});

describe('move library edits', () => {
  const { LibraryEdit } = mongoose.models;
  const asAdmin = () => User.findById.mockResolvedValue({ _id: userId, isAdmin: true });
  const chain = value => ({ select: () => ({ lean: async () => value }) });

  it('serves the saved edits to everyone', async () => {
    vi.spyOn(LibraryEdit, 'find').mockReturnValue({ select: () => ({ limit: () => ({ lean: async () => [{ styleId: 'house', slug: 'jack', name: 'The Jack' }] }) }) });
    const response = await request('/api/library', { authenticated: false });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ styleId: 'house', slug: 'jack', name: 'The Jack' }]);
  });

  it('reserves editing for administrators', async () => {
    const update = vi.spyOn(LibraryEdit, 'findOneAndUpdate');
    const response = await request('/api/library/house/jack', { method: 'PUT', body: { name: 'Hacked' } });
    expect(response.status).toBe(403);
    expect(update).not.toHaveBeenCalled();
  });

  it('saves only the fields sent, trimmed', async () => {
    asAdmin();
    const update = vi.spyOn(LibraryEdit, 'findOneAndUpdate').mockReturnValue(chain({ styleId: 'house', slug: 'jack', name: 'The Jack' }));
    const response = await request('/api/library/house/jack', { method: 'PUT', body: { name: ' The Jack ', steps: [' Bend ', 'Rise'] } });
    expect(response.status).toBe(200);
    const [filter, change, options] = update.mock.calls[0];
    expect(filter).toEqual({ styleId: 'house', slug: 'jack' });
    expect(change.$set).toMatchObject({ name: 'The Jack', steps: ['Bend', 'Rise'] });
    expect(change.$set).not.toHaveProperty('videoId');
    expect(options).toMatchObject({ upsert: true, runValidators: true });
  });

  it('looks up the title of a new video', async () => {
    asAdmin();
    vi.spyOn(LibraryEdit, 'findOne').mockReturnValue(chain(null));
    const update = vi.spyOn(LibraryEdit, 'findOneAndUpdate').mockReturnValue(chain({}));
    const original = app.locals.youtubeDetails;
    app.locals.youtubeDetails = vi.fn().mockResolvedValue({ title: 'Jack tutorial', author: '' });
    try {
      const response = await request('/api/library/house/jack', { method: 'PUT', body: { videoUrl: 'https://youtu.be/UPZVAe8pKhI' } });
      expect(response.status).toBe(200);
      expect(update.mock.calls[0][1].$set).toMatchObject({ videoId: 'UPZVAe8pKhI', videoTitle: 'Jack tutorial' });
    } finally {
      app.locals.youtubeDetails = original;
    }
  });

  it('rejects bad input before saving', async () => {
    asAdmin();
    const update = vi.spyOn(LibraryEdit, 'findOneAndUpdate');
    const cases = [
      ['/api/library/ballet/jack', { name: 'Plié' }, 404],
      ['/api/library/house/Bad_Slug', { name: 'Bad' }, 400],
      ['/api/library/house/jack', { steps: [] }, 400],
      ['/api/library/house/jack', { steps: Array.from({ length: 13 }, () => 'Step') }, 400],
      ['/api/library/house/jack', { videoUrl: 'https://example.com/watch?v=UPZVAe8pKhI' }, 400],
      ['/api/library/house/jack', { hidden: 'yes' }, 400],
      ['/api/library/house/jack', {}, 400]
    ];
    for (const [path, body, status] of cases) {
      const response = await request(path, { method: 'PUT', body });
      expect(response.status, path + ' ' + JSON.stringify(body)).toBe(status);
    }
    expect(update).not.toHaveBeenCalled();
  });

  it('saves a new running order', async () => {
    asAdmin();
    const bulk = vi.spyOn(LibraryEdit, 'bulkWrite').mockResolvedValue({});
    const response = await request('/api/library/house', { method: 'PUT', body: { order: ['loose-legs', 'jack'] } });
    expect(response.status).toBe(200);
    expect(bulk.mock.calls[0][0].map(op => [op.updateOne.filter.slug, op.updateOne.update.$set.order])).toEqual([['loose-legs', 0], ['jack', 1]]);
    const duplicate = await request('/api/library/house', { method: 'PUT', body: { order: ['jack', 'jack'] } });
    expect(duplicate.status).toBe(400);
  });

  it('restores a move by deleting its edit', async () => {
    asAdmin();
    vi.spyOn(LibraryEdit, 'deleteOne').mockResolvedValue({ deletedCount: 1 });
    const response = await request('/api/library/house/jack', { method: 'DELETE' });
    expect(response.status).toBe(200);
    expect(LibraryEdit.deleteOne).toHaveBeenCalledWith({ styleId: 'house', slug: 'jack' });
  });
});

describe('hardening', () => {
  it('does not advertise the framework', async () => {
    const response = await request('/api/styles', { authenticated: false });
    expect(response.headers.get('x-powered-by')).toBeNull();
  });

  it('rejects tokens signed with another algorithm', async () => {
    const forged = jwt.sign({ userId }, secret, { algorithm: 'HS512' });
    const response = await fetch(`${url}/api/auth/me`, { headers: { Authorization: `Bearer ${forged}` } });
    expect(response.status).toBe(401);
  });

  it('caps the size of submitted tip lists', async () => {
    const save = vi.spyOn(Prompt.prototype, 'save');
    const response = await request('/api/prompts', {
      body: { label: 'Many tips', description: 'Too many', tips: Array.from({ length: 21 }, (_, i) => `Tip ${i}`) }
    });
    expect(response.status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });

  it('never moderates a private prompt', async () => {
    User.findById.mockResolvedValue({ _id: userId, isAdmin: true });
    const update = vi.spyOn(Prompt, 'findOneAndUpdate').mockResolvedValue(null);
    const response = await request(`/api/prompts/${promptId}`, { method: 'PUT', body: { status: 'approved' } });
    expect(response.status).toBe(404);
    expect(update.mock.calls[0][0]).toEqual({ _id: promptId, status: { $ne: 'private' } });
  });

  it('hides internal error details from server errors', async () => {
    User.findById.mockResolvedValue({ _id: userId, isAdmin: true });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Prompt, 'find').mockImplementation(() => { throw new Error('connection string mongodb://secret-host'); });
    const response = await request('/api/admin/prompts/all');
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain('secret-host');
  });

  it('limits how fast one account can create prompts', async () => {
    vi.spyOn(Prompt.prototype, 'save').mockImplementation(async function () { return this; });
    const limitedUser = new mongoose.Types.ObjectId();
    User.findById.mockResolvedValue({ _id: limitedUser, isAdmin: false });
    const statuses = [];
    for (let i = 0; i < 11; i++) {
      const response = await request('/api/prompts', { body: { label: `Idea ${i}`, description: 'Practice', visibility: 'private' } });
      statuses.push(response.status);
    }
    expect(statuses.slice(0, 10).every(status => status === 200)).toBe(true);
    expect(statuses[10]).toBe(429);
  });
});
