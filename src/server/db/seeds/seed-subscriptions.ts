import { env } from "@/env"
import { db } from "@/server/db"
import { planPeriods, plans } from "@/server/db/schema"
import { randomUUID } from "node:crypto"

const DRAFT_PLAN = {
  id: "046dfd58-49b3-4371-9ee5-b9010dddfd24",
  name: "Epic Script - Draft Plan",
  isActive: true,
  monthlyPaddlePriceIdDev: "pri_01jznbwc0g2e5tap56rmpc847r",
  annualPaddlePriceIdDev: "pri_01k0vsygzch1e2x2apjc938zz3",
  monthlyPaddlePriceIdProd: "pri_01k22c7sxzmxz8cxvqn7hdzx0k",
  annualPaddlePriceIdProd: "pri_01k22c8vvb212mvmcbhwrgxmt3",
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
  monthlyPaddlePriceIdDev: "pri_01k0t40ye9tp95702h0tbq1b5z",
  annualPaddlePriceIdDev: "pri_01k211r5f4b4cddcgzbd5v9rx6",
  monthlyPaddlePriceIdProd: "pri_01k22ca0fjcmbd1551pgjf5mfa",
  annualPaddlePriceIdProd: "pri_01k22caw1nrw8pfxjbf34qgnpq",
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
  monthlyPaddlePriceIdDev: "pri_01k0vrtvv7kf9xnrhcg280z94p",
  annualPaddlePriceIdDev: "pri_01k211r5f4b4cddcgzbd5v9rx6",
  monthlyPaddlePriceIdProd: "pri_01k22cdde24cqdr02e4caw9v91",
  annualPaddlePriceIdProd: "pri_01k22ccwnv04yb7c6yqd8b27bt",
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
  monthlyPaddlePriceIdDev: "pri_01k0vs5j57r0wv32rczbz3fsfn",
  annualPaddlePriceIdDev: "pri_01k211vvct0x4s36gqh41xgwcq",
  monthlyPaddlePriceIdProd: "pri_01k22cexja5rjwdwdkyt8ra9m1",
  annualPaddlePriceIdProd: "pri_01k22ceeyay7n373gwyjvvg5m7",
  shortsCredits: 30,
  monthlyCredits: null,
  annualCredits: null,
  monthlyPrice: 1500,
  annualPrice: 14400,
}

export const seedSubscriptions = async () => {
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
        period: "monthly",
        planId: DRAFT_PLAN.id,
        price: DRAFT_PLAN.monthlyPrice,
        credits: DRAFT_PLAN.monthlyCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? DRAFT_PLAN.monthlyPaddlePriceIdDev
            : DRAFT_PLAN.monthlyPaddlePriceIdProd,
      },

      // Draft Plan - Annual
      {
        id: randomUUID(),
        period: "annual",
        planId: DRAFT_PLAN.id,
        price: DRAFT_PLAN.annualPrice,
        credits: DRAFT_PLAN.annualCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? DRAFT_PLAN.annualPaddlePriceIdDev
            : DRAFT_PLAN.annualPaddlePriceIdProd,
      },

      // Storyboard Plan - Monthly
      {
        id: randomUUID(),
        period: "monthly",
        planId: STORYBOARD_PLAN.id,
        price: STORYBOARD_PLAN.monthlyPrice,
        credits: STORYBOARD_PLAN.monthlyCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? STORYBOARD_PLAN.monthlyPaddlePriceIdDev
            : STORYBOARD_PLAN.monthlyPaddlePriceIdProd,
      },

      // Storyboard Plan - Annual
      {
        id: randomUUID(),
        period: "annual",
        planId: STORYBOARD_PLAN.id,
        price: STORYBOARD_PLAN.annualPrice,
        credits: STORYBOARD_PLAN.annualCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? STORYBOARD_PLAN.annualPaddlePriceIdDev
            : STORYBOARD_PLAN.annualPaddlePriceIdProd,
      },

      // Showrunner Plan - Monthly
      {
        id: randomUUID(),
        period: "monthly",
        planId: SHOWRUNNER_PLAN.id,
        price: SHOWRUNNER_PLAN.monthlyPrice,
        credits: SHOWRUNNER_PLAN.monthlyCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? SHOWRUNNER_PLAN.monthlyPaddlePriceIdDev
            : SHOWRUNNER_PLAN.monthlyPaddlePriceIdProd,
      },

      // Showrunner Plan - Annual
      {
        id: randomUUID(),
        period: "annual",
        planId: SHOWRUNNER_PLAN.id,
        price: SHOWRUNNER_PLAN.annualPrice,
        credits: SHOWRUNNER_PLAN.annualCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? SHOWRUNNER_PLAN.annualPaddlePriceIdDev
            : SHOWRUNNER_PLAN.annualPaddlePriceIdProd,
      },

      // Shorts Plan - Monthly
      {
        id: randomUUID(),
        period: "monthly",
        planId: SHORTS_PLAN.id,
        price: SHORTS_PLAN.monthlyPrice,
        credits: SHORTS_PLAN.monthlyCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? SHORTS_PLAN.monthlyPaddlePriceIdDev
            : SHORTS_PLAN.monthlyPaddlePriceIdProd,
      },

      // Shorts Plan - Annual
      {
        id: randomUUID(),
        period: "annual",
        planId: SHORTS_PLAN.id,
        price: SHORTS_PLAN.annualPrice,
        credits: SHORTS_PLAN.annualCredits,
        paddlePriceId:
          env.NODE_ENV === "development"
            ? SHORTS_PLAN.annualPaddlePriceIdDev
            : SHORTS_PLAN.annualPaddlePriceIdProd,
      },
    ])
  })
}
