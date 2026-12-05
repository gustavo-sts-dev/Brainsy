import { it, describe, expect, beforeAll, afterAll, vi } from "vitest";

import { buildApp } from "#src/app";
import type { FastifyInstance } from "fastify";
import { connectDatabase, type DB } from "#src/database/connect.database";

const { users, mockDatabase } = vi.hoisted(() => {
  const users: Array<Record<string, unknown>> = [];

  const toPublic = ({ password, ...rest }: Record<string, unknown>) => rest;

  const mockDatabase = {
    insert: vi.fn(() => ({
      values: vi.fn((data) => {
        const user = { id: crypto.randomUUID(), streak: 1, ...data };
        users.push(user);

        return {
          returning: vi.fn().mockResolvedValue([toPublic(user)]),
        };
      }),
    })),

    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve(users.slice(0, 1))),
        })),
      })),
    })),

    update: vi.fn(() => ({
      set: vi.fn((data) => ({
        where: vi.fn(() => ({
          returning: vi.fn(() =>
            Promise.resolve(
              users[0] ? [toPublic({ ...users[0], ...data })] : [],
            ),
          ),
        })),
      })),
    })),

    delete: vi.fn(() => ({
      where: vi.fn(() => Promise.resolve([])),
    })),
  };

  return { users, mockDatabase };
});

vi.mock("#src/database/connect.database", async () => {
  const { default: fp } = await import("fastify-plugin");

  return {
    connectDatabase: fp(async (fastify) => {
      fastify.decorate("db", mockDatabase as unknown as DB);
    }),
  };
});

describe("Auth integration tests", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp({
      bodyLimit: 2097152,
      logger: true,
      database: connectDatabase,
    });

    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("POST /register retorna 201", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: {
        name: "User",
        username: "user",
        email: "user@test.com",
        password: "123456789101112",
      },
    });

    console.log("STATUS:", res.statusCode);
    console.log("BODY:", res.body);

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({
      data: {
        user: {
          name: "User",
          username: "user",
          email: "user@test.com",
          streak: 1,
        },
      },
      status: "ok",
    });
  });

  it("POST /login retorna 200", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: {
        email: "user@test.com",
        password: "123456789101112",
      },
    });

    expect(res.statusCode).toBe(200);

    expect(res.json()).toMatchObject({
      status: expect.stringContaining("ok"),
      data: expect.anything(),
    });
  });
});
