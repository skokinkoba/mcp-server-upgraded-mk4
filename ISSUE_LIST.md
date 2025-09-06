# DIAGNOSE - Issue List

## BOOT BLOCKERS
None identified - server starts correctly

## PROTOCOL ERRORS  
1. **Missing stdio transport** - Standard MCP uses stdio, not HTTP
   - ROOT_CAUSE: Server only implements HTTP/FastAPI
   - PATCH_PLAN: Add stdio handler alongside HTTP

## ROUTING MISMATCHES
2. **Missing /api/revenue endpoint** - 404 errors in logs
   - ROOT_CAUSE: Route not implemented 
   - PATCH_PLAN: Add GET /api/revenue endpoint

3. **Missing /api/agents routes** - Referenced in requirements
   - ROOT_CAUSE: No agent management endpoints
   - PATCH_PLAN: Add /api/agents and /api/agents/meta

## ASYNC ISSUES  
4. **No connection pooling** - Single-threaded server
   - ROOT_CAUSE: Basic uvicorn setup
   - PATCH_PLAN: Keep current - works for MCP

## SCHEMA GAPS
5. **Inconsistent JSON-RPC errors** - All use code -32603
   - ROOT_CAUSE: Generic error handling
   - PATCH_PLAN: Add specific error codes per failure type

6. **No request validation** - Tools accept any arguments
   - ROOT_CAUSE: No schema validation
   - PATCH_PLAN: Add basic type checks (no new deps)

## PASS GATES
- Gate 1: /health returns 200 OK
- Gate 2: /api/capabilities returns auth success
- Gate 3: /api/revenue returns data (fix 404)
- Gate 4: MCP tools/list succeeds
- Gate 5: MCP tools/call echo succeeds