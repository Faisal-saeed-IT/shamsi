interface Env { ASSETS: { fetch(r: Request): Promise<Response> } }
export default { fetch: (req: Request, env: Env) => env.ASSETS.fetch(req) }
