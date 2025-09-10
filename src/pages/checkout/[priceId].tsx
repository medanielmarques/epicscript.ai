import { useUser } from "@clerk/nextjs"
import {
  type Environments,
  type Paddle,
  initializePaddle,
} from "@paddle/paddle-js"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"

export default function Checkout() {
  const router = useRouter()
  const { priceId } = router.query as { priceId: string }

  const [paddle, setPaddle] = useState<Paddle | null>(null)

  const { user } = useUser()

  useEffect(() => {
    if (!paddle?.Initialized && process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN) {
      void initializePaddle({
        token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,
        environment: process.env.NEXT_PUBLIC_PADDLE_ENV as Environments,
        eventCallback: () => {},
        checkout: {
          settings: {
            variant: "one-page",
            displayMode: "inline",
            theme: "light",
            allowLogout: !user?.primaryEmailAddress?.emailAddress,
            frameTarget: "paddle-checkout-frame",
            frameInitialHeight: 450,
            frameStyle:
              "width: 100%; background-color: transparent; border: none",
            successUrl: "/checkout/success",
          },
        },
      }).then(async (paddle) => {
        if (paddle && priceId) {
          setPaddle(paddle)
          paddle.Checkout.open({
            ...(user?.primaryEmailAddress?.emailAddress && {
              customer: { email: user.primaryEmailAddress.emailAddress },
            }),
            items: [{ priceId: priceId, quantity: 1 }],
            customData: { userId: user?.id },
          })
        }
      })
    }
  }, [priceId, paddle?.Initialized, user?.primaryEmailAddress?.emailAddress])

  return (
    <div
      className={
        "relative flex flex-col justify-between rounded-lg md:min-h-[400px] md:bg-background/80 md:p-10 md:pl-16 md:pt-16 md:backdrop-blur-[24px]"
      }
    >
      <div className={"flex flex-col gap-8 md:flex-row md:gap-16"}>
        <div className={"w-full md:w-[400px]"}></div>
        <div className={"min-w-[375px] lg:min-w-[535px]"}>
          <div className={"mb-8 text-base font-semibold leading-[20px]"}>
            Payment details
          </div>
          <div className={"paddle-checkout-frame"} />
        </div>
      </div>
    </div>
  )
}
