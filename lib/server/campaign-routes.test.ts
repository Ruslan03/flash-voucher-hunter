// @vitest-environment node
import { readdirSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { getSortedRoutes } from "next/dist/shared/lib/router/utils/sorted-routes"
import { expect, it } from "vitest"

it("registers campaign routes without conflicting dynamic slug names", () => {
  const root = join(process.cwd(), "app/api/v1/campaigns")
  const routes: string[] = []

  function collectRoutes(directory: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const entryPath = join(directory, entry.name)
      if (entry.isDirectory()) collectRoutes(entryPath)
      else if (entry.name === "route.ts") {
        const suffix = relative(root, directory).split(sep).join("/")
        routes.push(`/api/v1/campaigns${suffix ? `/${suffix}` : ""}`)
      }
    }
  }

  collectRoutes(root)
  expect(() => getSortedRoutes(routes)).not.toThrow()
})
