import { db } from "@/server/db"
import { users } from "@/server/db/schema"

export const usersData = [
  {
    id: "user_32qb6Tp3E8TPISWfbo1ShPVQQpL",
    email: "daniel.brz2009@gmail.com",
    name: "Daniel Marques",
    avatarUrl:
      "https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ29vZ2xlL2ltZ18zMnFiNlpJSmlHYm15QlRVa0s0S083Y2hTOHQifQ",
  },
  {
    id: "user_32U16L9IStb1ZaJlB9GhPJsH0qk",
    email: "danielmarquestwitter@gmail.com",
    name: "Daniel Marques Twitter",
    avatarUrl:
      "https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ29vZ2xlL2ltZ18zMlUxNktQRk0yRTlVS2pYRUVRcGVCU1hWNkkifQ",
  },

  {
    id: "user_32UGPwNrrf0TmP1g9egjoRm7vB5",
    email: "epicscriptapp@gmail.com",
    name: "Epic Script App",
    avatarUrl:
      "https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ29vZ2xlL2ltZ18zMlVHUHVJYjFNNWpsUU1kQldvMGdzUzBWdE4ifQ",
  },

  {
    id: "user_32WeGfsNdZXZNra7Pi0Agif8ICF",
    email: "deadringerthresh@gmail.com",
    name: "Dead Ringer Thresh",
    avatarUrl:
      "https://img.clerk.com/eyJ0eXBlIjoicHJveHkiLCJzcmMiOiJodHRwczovL2ltYWdlcy5jbGVyay5kZXYvb2F1dGhfZ29vZ2xlL2ltZ18zMldlR2lTNThkdUpsOEhZdjcyOTdpUmlZUnoifQ",
  },
]

export const seedUsers = async () => {
  await db.transaction(async (tx) => {
    await tx.insert(users).values(usersData)
  })
}
