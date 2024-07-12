import { Button } from "@/components/ui/button"
import { api } from "@/utils/api"
import Head from "next/head"

export default function Home() {
  const hello = api.post.hello.useQuery({ text: "from tRPC" })

  const createPost = api.post.create.useMutation()

  return (
    <>
      <Head>
        <title>Epic Script</title>
        <meta name="description" content="Epic Script" />
        <link rel="icon" href="/favicon.png" />
      </Head>
      <main>
        <section>
          <Button onClick={() => createPost.mutate({ name: "hello" })}>
            Create post
          </Button>
        </section>
      </main>
    </>
  )
}
