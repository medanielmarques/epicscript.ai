import { db } from "@/server/db"
import { planPeriods, plans } from "@/server/db/schema"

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
        id: "55f08833-c880-4970-b464-5bdde1231ef0",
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
        id: "647835e3-2bb4-4f4e-a4d8-09d124af2f52",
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
        id: "8b142834-41b6-4cca-a66e-fa23840f7804",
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
        id: "aaa3c075-e726-47f1-b53e-18174025ad94",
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
        id: "c6a924b3-c56b-4972-820b-a869428045d8",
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
        id: "0482ec13-15a2-4e50-9ca2-0302f97be36f",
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
        id: "ded8d260-110b-48bc-8aa2-a6dacab7d0d7",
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
        id: "7db41fca-beba-4f83-98b4-c92f72b6939d",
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
