import { db } from "@/server/db"
import { planPeriods, plans } from "@/server/db/schema"
import { randomUUID } from "node:crypto"

const DRAFT_PLAN = {
  id: "046dfd58-49b3-4371-9ee5-b9010dddfd24",
  name: "Epic Script - Draft Plan",
  isActive: true,
  paddlePriceId: "pri_01k0vsygzch1e2x2apjc938zz3",
  shortsCredits: null,
  monthlyCredits: 10,
  annualCredits: 126,
  monthlyPrice: 2900,
  annualPrice: 26400,
}

const STORYBOARD_PLAN = {
  id: "4d8ae2db-f109-45de-bf79-8ba8b226c0f5",
  name: "Epic Script - Storyboard Plan",
  isActive: true,
  paddlePriceId: "pri_01k0t40ye9tp95702h0tbq1b5z",
  shortsCredits: null,
  monthlyCredits: 20,
  annualCredits: 252,
  monthlyPrice: 5400,
  annualPrice: 48000,
}

const SHOWRUNNER_PLAN = {
  id: "157127f4-8783-4fca-807b-b53438ad3554",
  name: "Epic Script - Showrunner Plan",
  isActive: true,
  paddlePriceId: "pri_01k0vrtvv7kf9xnrhcg280z94p",
  shortsCredits: null,
  monthlyCredits: 40,
  annualCredits: 504,
  monthlyPrice: 11000,
  annualPrice: 96000,
}

const SHORTS_PLAN = {
  id: "cdea800a-7bae-4db0-ac00-be1cf1270146",
  name: "Epic Script - Shorts Plan",
  isActive: true,
  paddlePriceId: "pri_01k0vs5j57r0wv32rczbz3fsfn",
  shortsCredits: 30,
  monthlyCredits: null,
  annualCredits: null,
  monthlyPrice: 1500,
  annualPrice: 14400,
}

export const seedDatabase = async () => {
  await db.transaction(async (tx) => {
    await tx.insert(plans).values([
      {
        id: "046dfd58-49b3-4371-9ee5-b9010dddfd24",
        name: "Epic Script - Draft Plan",
        isActive: true,
      },
      {
        id: "157127f4-8783-4fca-807b-b53438ad3554",
        name: "Epic Script - Showrunner Plan",
        isActive: true,
      },
      {
        id: "4d8ae2db-f109-45de-bf79-8ba8b226c0f5",
        name: "Epic Script - Storyboard Plan",
        isActive: true,
      },
      {
        id: "cdea800a-7bae-4db0-ac00-be1cf1270146",
        name: "Epic Script - Shorts Plan",
        isActive: true,
      },
    ])

    await tx.insert(planPeriods).values([
      // Draft Plan - Monthly
      {
        id: randomUUID(),
        planId: "046dfd58-49b3-4371-9ee5-b9010dddfd24",
        period: "monthly",
        price: 2900,
        currency: "USD",
        credits: 10,
        paddlePriceId: "pri_01jznbwc0g2e5tap56rmpc847r",
        shortsCredits: null,
      },

      // Draft Plan - Annual
      {
        id: randomUUID(),
        planId: "046dfd58-49b3-4371-9ee5-b9010dddfd24",
        period: "annual",
        price: 26400,
        currency: "USD",
        credits: 126,
        paddlePriceId: "pri_01k0vsygzch1e2x2apjc938zz3",
        shortsCredits: null,
      },

      // Storyboard Plan - Monthly
      {
        id: randomUUID(),
        planId: "4d8ae2db-f109-45de-bf79-8ba8b226c0f5",
        period: "monthly",
        price: 5400,
        currency: "USD",
        credits: 20,
        paddlePriceId: "pri_01k0t40ye9tp95702h0tbq1b5z",
        shortsCredits: null,
      },

      // Storyboard Plan - Annual
      {
        id: randomUUID(),
        planId: "4d8ae2db-f109-45de-bf79-8ba8b226c0f5",
        period: "annual",
        price: 48000,
        currency: "USD",
        credits: 252,
        paddlePriceId: "pri_01k211r5f4b4cddcgzbd5v9rx6",
        shortsCredits: null,
      },

      // Showrunner Plan - Monthly
      {
        id: randomUUID(),
        planId: "157127f4-8783-4fca-807b-b53438ad3554",
        period: "monthly",
        price: 11000,
        currency: "USD",
        credits: 40,
        paddlePriceId: "pri_01k0vrtvv7kf9xnrhcg280z94p",
        shortsCredits: null,
      },

      // Showrunner Plan - Annual
      {
        id: randomUUID(),
        planId: "157127f4-8783-4fca-807b-b53438ad3554",
        period: "annual",
        price: 96000,
        currency: "USD",
        credits: 504,
        paddlePriceId: "pri_01k211ttge82sb30h74wm3t2ta",
        shortsCredits: null,
      },

      // Shorts Plan - Monthly
      {
        id: randomUUID(),
        planId: "cdea800a-7bae-4db0-ac00-be1cf1270146",
        period: "monthly",
        price: 1500,
        currency: "USD",
        credits: null,
        paddlePriceId: "pri_01k0vs5j57r0wv32rczbz3fsfn",
        shortsCredits: 30,
      },

      // Shorts Plan - Annual
      {
        id: randomUUID(),
        planId: "cdea800a-7bae-4db0-ac00-be1cf1270146",
        period: "annual",
        price: 14400,
        currency: "USD",
        credits: null,
        paddlePriceId: "pri_01k211vvct0x4s36gqh41xgwcq",
        shortsCredits: 372,
      },
    ])
  })
}
