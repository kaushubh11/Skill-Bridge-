import express from 'express'
import cookieParser from 'cookie-parser'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { loadUser, requireRole } from '../src/middleware/auth.js'
import User from '../src/models/User.js'

const graduate = { role: 'candidate', name: 'Test Person', email: 'test@example.com', password: 'long-enough' }
const employer = { ...graduate, role: 'employer', email: 'boss@example.com', company: 'Test Co' }
let mongo, app

beforeAll(async () => {
  process.env.JWT_SECRET = 'only-for-tests-only-for-tests-only-for-tests'
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await User.init()
})
beforeEach(async () => {
  await User.deleteMany()
  app = createApp({ limits: { accountFailures: 5, networkFailures: 8, newAccounts: 4 } })
})
afterAll(async () => {
  await mongoose.disconnect()
  await mongo?.stop()
})

const signup = (body, agent = request(app)) => agent.post('/api/auth/signup').send(body)
const login = (body, agent = request(app)) => agent.post('/api/auth/login').send(body)

test('sign up saves a hashed password and logs the person in', async () => {
  const agent = request.agent(app)
  const res = await signup({ ...graduate, email: ' Test@Example.com ' }, agent).expect(201)
  expect(res.body.user).toMatchObject({ name: 'Test Person', email: 'test@example.com', role: 'candidate' })
  expect(JSON.stringify(res.body)).not.toMatch(/password/i)
  expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/)
  const saved = await User.findOne().select('+passwordHash')
  expect(saved.passwordHash).toMatch(/^\$2b\$12\$/)
  const me = await agent.get('/api/auth/me').expect(200)
  expect(me.body.user.email).toBe('test@example.com')
})

test('employers need a company name', async () => {
  const res = await signup({ ...employer, company: ' ' }).expect(400)
  expect(res.body.errors.company).toBe('Enter your company name')
  const ok = await signup(employer).expect(201)
  expect(ok.body.user.companyName).toBe('Test Co')
})

test('an email can only be used once, whatever its capitals', async () => {
  await signup(graduate).expect(201)
  const res = await signup({ ...graduate, email: 'TEST@example.com' }).expect(409)
  expect(res.body.errors.email).toMatch(/already exists/)
  expect(await User.countDocuments()).toBe(1)
})

test('sign up refuses wrong details and made-up roles', async () => {
  const res = await signup({ role: 'candidate', name: '', email: 'nope', password: 'short' }).expect(400)
  expect(Object.keys(res.body.errors).sort()).toEqual(['email', 'name', 'password'])
  await signup({ ...graduate, role: 'admin' }).expect(400)
  await signup({ ...graduate, password: 'x'.repeat(73) }).expect(400)
  expect(await User.countDocuments()).toBe(0)
})

test('log in gives the same answer for a wrong password and an unknown email', async () => {
  await signup(graduate).expect(201)
  await login(graduate).expect(200)
  const wrong = await login({ ...graduate, password: 'not-the-password' }).expect(401)
  const unknown = await login({ ...graduate, email: 'nobody@example.com' }).expect(401)
  expect(wrong.body).toEqual(unknown.body)
  await login({ email: { $ne: null }, password: { $ne: null } }).expect(400)
})

test('log out ends the login', async () => {
  const agent = request.agent(app)
  await signup(graduate, agent).expect(201)
  await agent.post('/api/auth/logout').expect(204)
  expect((await agent.get('/api/auth/me')).body.user).toBeNull()
})

test('a copied token stops working after log out, and logging in again works', async () => {
  const cookie = (await signup(graduate).expect(201)).headers['set-cookie'][0].split(';')[0]
  const me = async (value) => (await request(app).get('/api/auth/me').set('Cookie', value)).body.user
  expect(await me(cookie)).not.toBeNull()
  await request(app).post('/api/auth/logout').set('Cookie', cookie).expect(204)
  expect(await me(cookie)).toBeNull()
  const again = (await login(graduate).expect(200)).headers['set-cookie'][0].split(';')[0]
  expect(await me(again)).not.toBeNull()
})

test('an altered token is ignored', async () => {
  const res = await request(app).get('/api/auth/me').set('Cookie', 'token=not.a.token').expect(200)
  expect(res.body.user).toBeNull()
})

test('repeated failures block that account but not others on the same network', async () => {
  await signup(graduate).expect(201)
  await signup(employer).expect(201)
  for (let i = 0; i < 5; i++) await login({ ...graduate, password: 'wrong' }).expect(401)
  await login(graduate).expect(429)
  await login({ ...graduate, email: 'TEST@example.com' }).expect(429)
  await login(employer).expect(200)
})

test('trying many different emails blocks the network', async () => {
  for (let i = 0; i < 8; i++) await login({ email: `person${i}@example.com`, password: 'wrong' }).expect(401)
  await login({ email: 'another@example.com', password: 'wrong' }).expect(429)
})

test('one network can only create so many accounts, and mistakes do not count', async () => {
  await signup({ ...graduate, password: 'short' }).expect(400)
  for (let i = 0; i < 4; i++) await signup({ ...graduate, email: `person${i}@example.com` }).expect(201)
  await signup({ ...graduate, email: 'one-more@example.com' }).expect(429)
  expect(await User.countDocuments()).toBe(4)
})

test('role guards let in only the right role', async () => {
  const guarded = express().use(cookieParser(), loadUser).get('/', requireRole('employer'), (req, res) => res.send('ok'))
  const cookieFor = async (person) => (await signup(person)).headers['set-cookie'][0].split(';')[0]
  await request(guarded).get('/').expect(401)
  await request(guarded).get('/').set('Cookie', await cookieFor(graduate)).expect(403)
  await request(guarded).get('/').set('Cookie', await cookieFor(employer)).expect(200)
})
