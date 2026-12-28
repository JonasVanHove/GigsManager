/**
 * OpenAPI 3.0 description of the GigsManager REST API.
 *
 * Served at GET /api/openapi. Authentication accepts two bearer credentials:
 *
 *  - Supabase JWT  — the normal browser session token.
 *  - API token     — `gm_...` tokens issued by a superadmin via
 *                    /api/superadmin/users/{userId}/tokens. They authenticate
 *                    as the owning user and work on every endpoint that
 *                    accepts `bearerAuth` below.
 */
export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "GigsManager API",
    version: "1.8.0",
    description:
      "REST API for managing gigs, setlists, songs, bands, investments, notes, notifications, settings, share links, reports and exports in GigsManager.\n\n" +
      "## Authentication\n\n" +
      "Send `Authorization: Bearer <token>` on every protected endpoint. Two token types are accepted:\n\n" +
      "| Type | Format | Issued by |\n" +
      "| --- | --- | --- |\n" +
      "| Supabase JWT | `eyJ...` | The app's sign-in flow |\n" +
      "| API token | `gm_...` | A superadmin via `POST /api/superadmin/users/{userId}/tokens` |\n\n" +
      "API tokens carry the owning user's full permissions and are shown only once at creation.",
  },
  servers: [
    {
      url: "/",
      description: "Current deployment",
    },
  ],
  tags: [
    { name: "Health" },
    { name: "Metrics" },
    { name: "Gigs" },
    { name: "Gig Chat" },
    { name: "Attachments" },
    { name: "Setlists" },
    { name: "Setlist Items" },
    { name: "Songs" },
    { name: "Bands" },
    { name: "Band Members" },
    { name: "Investments" },
    { name: "Notes" },
    { name: "Notifications" },
    { name: "Settings" },
    { name: "Share Links" },
    { name: "Reports" },
    { name: "Exports" },
    { name: "Calendar" },
    { name: "Webhooks" },
    { name: "SuperAdmin" },
    { name: "API Tokens" },
    { name: "Debug" },
    { name: "System" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT or gm_ API token",
        description:
          "Supabase session JWT or a superadmin-issued `gm_...` API token. Both authenticate as the user.",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          error: { type: "string" },
          details: { type: "string" },
        },
      },
      Gig: {
        type: "object",
        properties: {
          id: { type: "string" },
          eventName: { type: "string" },
          performers: { type: "string" },
          date: { type: "string", format: "date-time" },
          performanceFee: { type: "number" },
          technicalFee: { type: "number" },
          paymentReceived: { type: "boolean" },
          bandPaid: { type: "boolean" },
          band: {
            type: "object",
            nullable: true,
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              color: { type: "string" },
              chatType: { type: "string", nullable: true },
              chatUrl: { type: "string", nullable: true },
            },
          },
          sharedWithMe: { type: "boolean" },
          canEdit: { type: "boolean" },
        },
      },
      GigsListResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Gig" },
          },
          total: { type: "number" },
          take: { type: "number" },
          skip: { type: "number" },
          degraded: { type: "boolean" },
        },
      },
      GigInput: {
        type: "object",
        required: ["eventName", "date", "performers", "numberOfMusicians", "performanceFee", "technicalFee"],
        properties: {
          eventName: { type: "string" },
          date: { type: "string", format: "date-time" },
          performers: { type: "string" },
          numberOfMusicians: { type: "integer", minimum: 1 },
          performanceLineup: { type: "string", nullable: true },
          managerPerforms: { type: "boolean" },
          isCharity: { type: "boolean" },
          isTentative: { type: "boolean" },
          performanceFee: { type: "number", minimum: 0 },
          performanceFeeUnknown: { type: "boolean" },
          technicalFee: { type: "number", minimum: 0 },
          managerBonusType: { type: "string", enum: ["fixed", "percentage"] },
          managerBonusAmount: { type: "number", minimum: 0 },
          claimPerformanceFee: { type: "boolean" },
          claimTechnicalFee: { type: "boolean" },
          technicalFeeClaimAmount: { type: "number", nullable: true },
          managerHandlesDistribution: { type: "boolean" },
          isFinancialHidden: { type: "boolean" },
          advanceReceivedByManager: { type: "number", minimum: 0 },
          advanceToMusicians: { type: "number", minimum: 0 },
          paymentReceived: { type: "boolean" },
          paymentReceivedDate: { type: "string", format: "date-time", nullable: true },
          bandPaid: { type: "boolean" },
          bandPaidDate: { type: "string", format: "date-time", nullable: true },
          bookingDate: { type: "string", format: "date-time" },
          notes: { type: "string", nullable: true },
          venueName: { type: "string", nullable: true },
          venueLocation: { type: "string", nullable: true },
          soundcheckTime: { type: "string", nullable: true },
          doorsOpenTime: { type: "string", nullable: true },
          performanceDurationMinutes: { type: "integer", nullable: true },
          gearSetupNotes: { type: "string", nullable: true },
          organizerName: { type: "string", nullable: true },
          organizerEmail: { type: "string", nullable: true },
          organizerPhone: { type: "string", nullable: true },
          setlistId: { type: "string", nullable: true },
          bandId: { type: "string", nullable: true },
        },
      },
      BulkUpdateRequest: {
        type: "object",
        required: ["updates"],
        properties: {
          updates: {
            type: "array",
            items: {
              type: "object",
              required: ["id", "updates"],
              properties: {
                id: { type: "string" },
                updates: { type: "object", additionalProperties: true },
              },
            },
          },
        },
      },
      Song: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          notes: { type: "string", nullable: true },
          date: { type: "string", format: "date-time" },
          tags: {
            type: "array",
            items: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } } },
          },
          bands: {
            type: "array",
            items: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } } },
          },
          attachments: { type: "array", items: { type: "object", additionalProperties: true } },
        },
      },
      Setlist: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          items: { type: "array", items: { type: "object", additionalProperties: true } },
          gigs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                eventName: { type: "string" },
                date: { type: "string", format: "date-time" },
              },
            },
          },
          band: {
            type: "object",
            nullable: true,
            properties: {
              id: { type: "string" },
              name: { type: "string" },
              color: { type: "string", nullable: true },
              logoUrl: { type: "string", nullable: true },
            },
          },
        },
      },
      Band: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          color: { type: "string", nullable: true },
          logoUrl: { type: "string", nullable: true },
          chatType: { type: "string", nullable: true },
          chatUrl: { type: "string", nullable: true },
          canMembersEdit: { type: "boolean" },
          inviteCode: { type: "string", nullable: true },
        },
      },
      BandMember: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string", nullable: true },
          phone: { type: "string", nullable: true },
          isLeader: { type: "boolean" },
          bands: { type: "array", items: { type: "string" } },
        },
      },
      Investment: {
        type: "object",
        properties: {
          id: { type: "string" },
          amount: { type: "number" },
          description: { type: "string", nullable: true },
          date: { type: "string", format: "date-time" },
          sharedWithMusician: { type: "boolean" },
          contributors: { type: "array", items: { type: "object", additionalProperties: true } },
        },
      },
      Notification: {
        type: "object",
        properties: {
          id: { type: "string" },
          type: { type: "string" },
          title: { type: "string" },
          body: { type: "string", nullable: true },
          status: { type: "string", enum: ["unread", "read", "dismissed"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      PhotoNote: {
        type: "object",
        properties: {
          id: { type: "string" },
          imageUrl: { type: "string" },
          annotations: { type: "array", items: { type: "object", additionalProperties: true } },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      ShareLink: {
        type: "object",
        properties: {
          id: { type: "string" },
          identifier: { type: "string" },
          title: { type: "string", nullable: true },
          gigIds: { type: "array", items: { type: "string" } },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ApiToken: {
        type: "object",
        properties: {
          id: { type: "string" },
          label: { type: "string" },
          prefix: { type: "string", description: "First characters of the token, for display" },
          createdAt: { type: "string", format: "date-time" },
          lastUsedAt: { type: "string", format: "date-time", nullable: true },
          expiresAt: { type: "string", format: "date-time", nullable: true },
          revokedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      ApiTokenCreated: {
        allOf: [
          { $ref: "#/components/schemas/ApiToken" },
          {
            type: "object",
            properties: {
              secret: {
                type: "string",
                description: "Plaintext token — returned ONLY in the creation response",
              },
            },
          },
        ],
      },
      FinancialReportResponse: {
        type: "object",
        properties: {
          summary: { type: "object", additionalProperties: true },
          monthlyBreakdown: {
            type: "array",
            items: { type: "object", additionalProperties: true },
          },
          gigs: {
            type: "array",
            items: { type: "object", additionalProperties: true },
          },
        },
      },
      HealthResponse: {
        type: "object",
        properties: {
          status: { type: "string" },
          database: { type: "string" },
          latencyMs: { type: "number" },
          timestamp: { type: "string", format: "date-time" },
        },
      },
      DebugTokenRequest: {
        type: "object",
        required: ["token"],
        properties: {
          token: { type: "string" },
        },
      },
    },
    parameters: {
      IdParam: {
        in: "path",
        name: "id",
        required: true,
        schema: { type: "string" },
        description: "Resource id",
      },
      UserIdParam: {
        in: "path",
        name: "userId",
        required: true,
        schema: { type: "string" },
        description: "Internal user id",
      },
      TokenIdParam: {
        in: "path",
        name: "tokenId",
        required: true,
        schema: { type: "string" },
        description: "API token id",
      },
      Unauthorized: {
        description: "Missing or invalid credentials",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      Forbidden: {
        description: "Authenticated but not allowed",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      NotFound: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
      BadRequest: {
        description: "Invalid request payload or parameters",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
          },
        },
      },
    },
  },
  paths: {
    // ── System ────────────────────────────────────────────────────────────
    "/api/openapi": {
      get: {
        tags: ["System"],
        summary: "This OpenAPI document",
        responses: {
          "200": {
            description: "OpenAPI 3.0 JSON document",
            content: { "application/json": { schema: { type: "object" } } },
          },
        },
      },
    },
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Liveness + database connectivity check",
        responses: {
          "200": {
            description: "Healthy",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthResponse" },
              },
            },
          },
          "503": {
            description: "Unhealthy",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/health/metrics": {
      get: {
        tags: ["Metrics"],
        summary: "Performance metrics summary",
        parameters: [
          {
            in: "query",
            name: "detailed",
            required: false,
            schema: { type: "boolean" },
            description: "Return recent raw metrics and vitals when true",
          },
        ],
        responses: {
          "200": {
            description: "Metrics payload",
            content: {
              "application/json": {
                schema: { type: "object", additionalProperties: true },
              },
            },
          },
        },
      },
    },
    "/api/auth-webhook": {
      get: {
        tags: ["System"],
        summary: "Supabase auth webhook (verification)",
        responses: { "200": { description: "OK" } },
      },
      post: {
        tags: ["System"],
        summary: "Supabase auth webhook (user events)",
        description: "Called by Supabase Auth hooks; signature-verified.",
        responses: {
          "200": { description: "Processed" },
          "401": { description: "Invalid signature" },
        },
      },
    },
    "/api/debug/token": {
      post: {
        tags: ["Debug"],
        summary: "Validate a bearer token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DebugTokenRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Token validation result",
            content: {
              "application/json": {
                schema: { type: "object", additionalProperties: true },
              },
            },
          },
        },
      },
    },

    // ── Gigs ──────────────────────────────────────────────────────────────
    "/api/gigs": {
      get: {
        tags: ["Gigs"],
        summary: "List gigs (paginated, owner + band-shared)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "take",
            schema: { type: "integer", minimum: 1, maximum: 200, default: 100 },
            required: false,
          },
          {
            in: "query",
            name: "skip",
            schema: { type: "integer", minimum: 0, default: 0 },
            required: false,
          },
        ],
        responses: {
          "200": {
            description: "List of gigs",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GigsListResponse" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Gigs"],
        summary: "Create a gig",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GigInput" },
            },
          },
        },
        responses: {
          "201": {
            description: "Created gig",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Gig" },
              },
            },
          },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/gigs/bulk-update": {
      patch: {
        tags: ["Gigs"],
        summary: "Bulk update gigs",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BulkUpdateRequest" },
            },
          },
        },
        responses: {
          "200": { description: "Bulk update result" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/gigs/ai-schedule": {
      post: {
        tags: ["Gigs"],
        summary: "AI-suggested gig schedule",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "AI schedule suggestions" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/gigs/chat-unread": {
      get: {
        tags: ["Gig Chat"],
        summary: "Batched unread message counts per gig",
        description:
          "Returns `{ counts: { [gigId]: number } }` for up to 100 gig ids the caller may see. Polled by the dashboard every 30s.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "ids",
            required: true,
            schema: { type: "string" },
            description: "Comma-separated gig ids (max 100)",
          },
        ],
        responses: {
          "200": {
            description: "Unread counts keyed by gig id",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    counts: {
                      type: "object",
                      additionalProperties: { type: "integer" },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/gigs/{id}": {
      get: {
        tags: ["Gigs"],
        summary: "Get a single gig (redacted for bandmates)",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": {
            description: "Gig",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Gig" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      put: {
        tags: ["Gigs"],
        summary: "Replace gig fields",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GigInput" },
            },
          },
        },
        responses: {
          "200": { description: "Updated gig" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      patch: {
        tags: ["Gigs"],
        summary: "Partially update a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated gig" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Gigs"],
        summary: "Delete a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/gigs/{id}/ai-summary": {
      post: {
        tags: ["Gigs"],
        summary: "AI summary of a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "AI-generated summary" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/gigs/{id}/ai-draft-message": {
      post: {
        tags: ["Gigs"],
        summary: "AI-drafted message about a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Drafted message text" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/gigs/{id}/band-members": {
      get: {
        tags: ["Band Members"],
        summary: "Band members linked to a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": {
            description: "List of band members",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/BandMember" },
                },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/gigs/{id}/chat": {
      get: {
        tags: ["Gig Chat"],
        summary: "Gig chat messages",
        description: "Add `?markRead=1` to mark the thread read for the caller.",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "query",
            name: "markRead",
            required: false,
            schema: { type: "string", enum: ["0", "1"] },
          },
        ],
        responses: {
          "200": { description: "Chat messages" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      post: {
        tags: ["Gig Chat"],
        summary: "Post a chat message to a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["content"],
                properties: { content: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "201": { description: "Message created" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/gigs/{id}/attachments": {
      get: {
        tags: ["Attachments"],
        summary: "List attachments on a gig",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Attachments" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      post: {
        tags: ["Attachments"],
        summary: "Upload an attachment to a gig (multipart/form-data)",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  file: { type: "string", format: "binary" },
                  caption: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Attachment created" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/gigs/{id}/attachments/{attachmentId}": {
      delete: {
        tags: ["Attachments"],
        summary: "Delete a gig attachment",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "path",
            name: "attachmentId",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Songs ─────────────────────────────────────────────────────────────
    "/api/songs": {
      get: {
        tags: ["Songs"],
        summary: "List songs with tags, bands and (optional) attachments",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "includeAttachments",
            required: false,
            schema: { type: "string", enum: ["true", "false"] },
          },
        ],
        responses: {
          "200": {
            description: "Songs",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Song" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Songs"],
        summary: "Create a song",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: {
                  title: { type: "string" },
                  notes: { type: "string", nullable: true },
                  date: { type: "string", format: "date-time" },
                  tagIds: { type: "array", items: { type: "string" } },
                  tagNames: { type: "array", items: { type: "string" } },
                  bandIds: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created song" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      patch: {
        tags: ["Songs"],
        summary: "Update a song",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated song" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Songs"],
        summary: "Delete a song",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Setlists ──────────────────────────────────────────────────────────
    "/api/setlists": {
      get: {
        tags: ["Setlists"],
        summary: "List setlists (own + band-shared)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "includeAttachments",
            required: false,
            schema: { type: "string", enum: ["true", "false"] },
          },
        ],
        responses: {
          "200": {
            description: "Setlists with items",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Setlist" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Setlists"],
        summary: "Create a setlist",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: {
                  title: { type: "string" },
                  items: { type: "array", items: { type: "object", additionalProperties: true } },
                  bandId: { type: "string", nullable: true },
                  gigIds: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created setlist" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/setlists/parse": {
      post: {
        tags: ["Setlists"],
        summary: "Parse free text into a structured setlist (AI)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["text"],
                properties: { text: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Parsed setlist structure" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/setlists/{id}": {
      get: {
        tags: ["Setlists"],
        summary: "Get a setlist",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "query",
            name: "includeAttachments",
            required: false,
            schema: { type: "string", enum: ["true", "false"] },
          },
        ],
        responses: {
          "200": {
            description: "Setlist",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Setlist" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      patch: {
        tags: ["Setlists"],
        summary: "Update a setlist (items may be replaced wholesale)",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated setlist" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Setlists"],
        summary: "Delete a setlist",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/setlists/{id}/export": {
      get: {
        tags: ["Setlists"],
        summary: "Export a setlist (PDF/print document)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "query",
            name: "includeChords",
            required: false,
            schema: { type: "string", enum: ["0", "1"] },
          },
          {
            in: "query",
            name: "includeTuning",
            required: false,
            schema: { type: "string", enum: ["0", "1"] },
          },
          {
            in: "query",
            name: "includeImages",
            required: false,
            schema: { type: "string" },
            description: "Default on; pass 0 to disable",
          },
          {
            in: "query",
            name: "locale",
            required: false,
            schema: { type: "string", default: "nl" },
          },
        ],
        responses: {
          "200": {
            description: "Exported document",
            content: {
              "application/pdf": { schema: { type: "string", format: "binary" } },
              "text/html": { schema: { type: "string" } },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/setlists/{id}/ai-analyze": {
      post: {
        tags: ["Setlists"],
        summary: "AI analysis of a setlist",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "AI analysis result" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/setlist-items/{id}/attachments": {
      get: {
        tags: ["Setlist Items"],
        summary: "List attachments on a setlist item",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Attachments" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      post: {
        tags: ["Setlist Items"],
        summary: "Upload an attachment to a setlist item",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  file: { type: "string", format: "binary" },
                  caption: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Attachment created" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/setlist-items/{id}/attachments/reorder": {
      post: {
        tags: ["Setlist Items"],
        summary: "Reorder setlist item attachments",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["orderedIds"],
                properties: {
                  orderedIds: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Reordered" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/setlist-items/{id}/attachments/{attachmentId}": {
      patch: {
        tags: ["Setlist Items"],
        summary: "Update a setlist item attachment (caption/order)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "path",
            name: "attachmentId",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Setlist Items"],
        summary: "Delete a setlist item attachment",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "path",
            name: "attachmentId",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/attachments/{id}": {
      delete: {
        tags: ["Attachments"],
        summary: "Delete an attachment (song or generic)",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Bands & members ───────────────────────────────────────────────────
    "/api/bands": {
      get: {
        tags: ["Bands"],
        summary: "List bands",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Bands",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Band" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Bands"],
        summary: "Create a band",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string" },
                  color: { type: "string" },
                  chatType: { type: "string", nullable: true },
                  chatUrl: { type: "string", nullable: true },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created band" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      patch: {
        tags: ["Bands"],
        summary: "Update a band",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["id"],
                properties: {
                  id: { type: "string" },
                  name: { type: "string" },
                  color: { type: "string" },
                  logoUrl: { type: "string", nullable: true },
                  chatType: { type: "string", nullable: true },
                  chatUrl: { type: "string", nullable: true },
                  canMembersEdit: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Updated band" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Bands"],
        summary: "Delete a band",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["id"],
                properties: { id: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/bands/invite": {
      get: {
        tags: ["Bands"],
        summary: "Preview a public band invite code or personal invite token",
        parameters: [
          {
            in: "query",
            name: "code",
            schema: { type: "string" },
          },
          {
            in: "query",
            name: "token",
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Minimal band preview + alreadyMember flag" },
          "409": { description: "Invitation already used" },
          "410": { description: "Invitation expired or revoked" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      post: {
        tags: ["Bands"],
        summary: "Get or rotate a band's invite code (owner/leader only)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["bandId"],
                properties: {
                  bandId: { type: "string" },
                  regenerate: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Invite code + join link" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/bands/email-invite": {
      post: {
        tags: ["Bands"],
        summary: "Send a personal, expiring band invitation by email (leader/owner only)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["bandId", "email"],
                properties: {
                  bandId: { type: "string" },
                  email: { type: "string", format: "email" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Invitation created and email sent" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
          "502": { description: "Invitation created, but email delivery failed; use the returned link" },
        },
      },
    },
    "/api/bands/join": {
      post: {
        tags: ["Bands"],
        summary: "Accept a band invite code or email-bound invitation token",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  code: { type: "string" },
                  token: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Joined" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "409": { description: "Invitation already used" },
          "410": { description: "Invitation expired or revoked" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/bands/{id}/leave": {
      post: {
        tags: ["Bands"],
        summary: "Leave a band",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Left" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Bands"],
        summary: "Leave a band (alias of POST)",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Left" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/bands/{id}/members": {
      get: {
        tags: ["Band Members"],
        summary: "List members of a band",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": {
            description: "Members",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/BandMember" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Band Members"],
        summary: "Remove a member from a band",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "query",
            name: "memberId",
            required: false,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Removed" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/bands/{id}/members/{memberId}": {
      delete: {
        tags: ["Band Members"],
        summary: "Remove a specific member from a band",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/IdParam" },
          {
            in: "path",
            name: "memberId",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Removed" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/bands/{id}/regenerate-invite": {
      post: {
        tags: ["Bands"],
        summary: "Rotate a band's invite code",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "New invite code" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/band-members": {
      get: {
        tags: ["Band Members"],
        summary: "List the caller's band members with earnings totals",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Band members",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/BandMember" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Band Members"],
        summary: "Create a band member",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string", nullable: true },
                  phone: { type: "string", nullable: true },
                  bands: { type: "array", items: { type: "string" } },
                  isLeader: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created member" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/band-members/{id}": {
      get: {
        tags: ["Band Members"],
        summary: "Get a band member",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": {
            description: "Band member",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/BandMember" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      patch: {
        tags: ["Band Members"],
        summary: "Update a band member",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Band Members"],
        summary: "Delete a band member",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/band-members/{id}/gigs": {
      put: {
        tags: ["Band Members"],
        summary: "Replace the gig assignments of a band member",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  gigIds: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Updated assignments" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Investments ───────────────────────────────────────────────────────
    "/api/investments": {
      get: {
        tags: ["Investments"],
        summary: "List investments with contributors",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Investments",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Investment" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Investments"],
        summary: "Create an investment",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["amount"],
                properties: {
                  amount: { type: "number" },
                  description: { type: "string", nullable: true },
                  date: { type: "string", format: "date-time" },
                  sharedWithMusician: { type: "boolean" },
                  contributorIds: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created investment" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      patch: {
        tags: ["Investments"],
        summary: "Update an investment",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Investments"],
        summary: "Delete an investment",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Notes ─────────────────────────────────────────────────────────────
    "/api/notes": {
      get: {
        tags: ["Notes"],
        summary: "List photo notes",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Notes",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/PhotoNote" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Notes"],
        summary: "Create a photo note",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["imageUrl"],
                properties: {
                  imageUrl: { type: "string" },
                  annotations: { type: "array", items: { type: "object", additionalProperties: true } },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created note" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/notes/{id}": {
      get: {
        tags: ["Notes"],
        summary: "Get a photo note",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": {
            description: "Note",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PhotoNote" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      put: {
        tags: ["Notes"],
        summary: "Update a photo note",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Notes"],
        summary: "Delete a photo note",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/IdParam" }],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Notifications ─────────────────────────────────────────────────────
    "/api/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "List notifications",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "limit",
            required: false,
            schema: { type: "integer", default: 20 },
          },
          {
            in: "query",
            name: "status",
            required: false,
            schema: { type: "string", enum: ["unread", "read", "dismissed"] },
          },
        ],
        responses: {
          "200": {
            description: "Notifications",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    notifications: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Notification" },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      patch: {
        tags: ["Notifications"],
        summary: "Update a notification status",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["action"],
                properties: {
                  action: { type: "string", enum: ["read", "dismiss"] },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      post: {
        tags: ["Notifications"],
        summary: "Mark all notifications as read / clear",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Cleared" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },

    // ── Settings ──────────────────────────────────────────────────────────
    "/api/settings": {
      get: {
        tags: ["Settings"],
        summary: "Get user settings (defaults when unset)",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "User settings",
            content: {
              "application/json": {
                schema: { type: "object", additionalProperties: true },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      put: {
        tags: ["Settings"],
        summary: "Upsert user settings",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Saved settings" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },

    // ── Share links ───────────────────────────────────────────────────────
    "/api/share-links": {
      get: {
        tags: ["Share Links"],
        summary: "List the caller's share links",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Share links",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/ShareLink" } },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Share Links"],
        summary: "Create a share link",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string", nullable: true },
                  gigIds: { type: "array", items: { type: "string" } },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created share link" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/share-links/{identifier}": {
      get: {
        tags: ["Share Links"],
        summary: "Get a share link (owner view)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "identifier",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": {
            description: "Share link",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ShareLink" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      patch: {
        tags: ["Share Links"],
        summary: "Update a share link",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "identifier",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Share Links"],
        summary: "Delete a share link",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "identifier",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/share-links/{identifier}/verify": {
      post: {
        tags: ["Share Links"],
        summary: "Public verification of a share-link passcode",
        description: "Unauthenticated; rate-limited. Used by the public /share page.",
        parameters: [
          {
            in: "path",
            name: "identifier",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["passcode"],
                properties: { passcode: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Verification result" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "429": { description: "Rate limited" },
        },
      },
    },

    // ── Reports & exports ─────────────────────────────────────────────────
    "/api/reports/financial": {
      get: {
        tags: ["Reports"],
        summary: "Financial report for a period",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "startDate",
            schema: { type: "string", format: "date" },
          },
          {
            in: "query",
            name: "endDate",
            schema: { type: "string", format: "date" },
          },
          {
            in: "query",
            name: "period",
            schema: {
              type: "string",
              enum: ["month", "quarter", "year", "all"],
            },
          },
        ],
        responses: {
          "200": {
            description: "Financial report",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/FinancialReportResponse" },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/exports/summary": {
      get: {
        tags: ["Exports"],
        summary: "Export gigs/summary/report as CSV or JSON",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "type",
            required: false,
            schema: { type: "string", enum: ["gigs", "summary", "report"], default: "gigs" },
          },
          {
            in: "query",
            name: "format",
            required: false,
            schema: { type: "string", enum: ["csv", "json"], default: "csv" },
          },
        ],
        responses: {
          "200": {
            description: "Export file",
            content: {
              "text/csv": { schema: { type: "string" } },
              "application/json": { schema: { type: "object", additionalProperties: true } },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },

    // ── Calendar ──────────────────────────────────────────────────────────
    "/api/calendar/token": {
      get: {
        tags: ["Calendar"],
        summary: "Get the caller's calendar feed token",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Calendar token + feed URL" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Calendar"],
        summary: "Create/rotate the calendar feed token",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "New calendar token + feed URL" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      delete: {
        tags: ["Calendar"],
        summary: "Revoke the calendar feed token",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Revoked" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
    },
    "/api/calendar/{token}": {
      get: {
        tags: ["Calendar"],
        summary: "Public iCalendar feed (token in path)",
        description:
          "Unauthenticated — the calendar token IS the credential. Subscribe from Google/Apple/Outlook.",
        parameters: [
          {
            in: "path",
            name: "token",
            required: true,
            schema: { type: "string" },
          },
          {
            in: "query",
            name: "days",
            required: false,
            schema: { type: "integer" },
            description: "Window size in days",
          },
        ],
        responses: {
          "200": {
            description: "iCalendar (.ics) feed",
            content: { "text/calendar": { schema: { type: "string" } } },
          },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Webhooks ──────────────────────────────────────────────────────────
    "/api/webhooks": {
      get: {
        tags: ["Webhooks"],
        summary: "List outgoing webhooks",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Webhooks" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      post: {
        tags: ["Webhooks"],
        summary: "Create a webhook",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["url"],
                properties: {
                  url: { type: "string", format: "uri" },
                  events: { type: "array", items: { type: "string" } },
                  secret: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created" },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
        },
      },
      patch: {
        tags: ["Webhooks"],
        summary: "Update a webhook",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      delete: {
        tags: ["Webhooks"],
        summary: "Delete a webhook",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "id",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Deleted" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── Superadmin ────────────────────────────────────────────────────────
    "/api/superadmin/status": {
      get: {
        tags: ["SuperAdmin"],
        summary: "Whether the caller is a superadmin",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Access status",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { superAdmin: { type: "boolean" } },
                },
              },
            },
          },
        },
      },
    },
    "/api/superadmin/stats": {
      get: {
        tags: ["SuperAdmin"],
        summary: "Platform-wide statistics",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "includeDemo",
            required: false,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Stats payload" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
        },
      },
    },
    "/api/superadmin/users": {
      get: {
        tags: ["SuperAdmin"],
        summary: "List all users with activity stats",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Users" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
        },
      },
    },
    "/api/superadmin/users/{userId}": {
      get: {
        tags: ["SuperAdmin"],
        summary: "Detailed view of one user (gigs, earnings, members, investments)",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/UserIdParam" }],
        responses: {
          "200": { description: "User detail payload" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },

    // ── API tokens ────────────────────────────────────────────────────────
    "/api/superadmin/users/{userId}/tokens": {
      get: {
        tags: ["API Tokens"],
        summary: "List API tokens issued for a user",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/UserIdParam" }],
        responses: {
          "200": {
            description: "Tokens (metadata only — never the secret or hash)",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    tokens: {
                      type: "array",
                      items: { $ref: "#/components/schemas/ApiToken" },
                    },
                  },
                },
              },
            },
          },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
      post: {
        tags: ["API Tokens"],
        summary: "Issue a new API token for a user",
        description:
          "Returns the plaintext token (`secret`) exactly once. Store it securely — it cannot be retrieved again. Use it as `Authorization: Bearer gm_...` on any authenticated endpoint.",
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: "#/components/parameters/UserIdParam" }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  label: {
                    type: "string",
                    maxLength: 120,
                    description: "Human label, e.g. \"Backup script\"",
                  },
                  expiresInDays: {
                    type: "integer",
                    minimum: 1,
                    maximum: 3650,
                    description: "Optional expiry; omit for a non-expiring token",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Token created — `secret` is shown only here",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    token: { $ref: "#/components/schemas/ApiTokenCreated" },
                    warning: { type: "string" },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/parameters/BadRequest" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
    "/api/superadmin/users/{userId}/tokens/{tokenId}": {
      delete: {
        tags: ["API Tokens"],
        summary: "Revoke an API token",
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: "#/components/parameters/UserIdParam" },
          { $ref: "#/components/parameters/TokenIdParam" },
        ],
        responses: {
          "200": { description: "Revoked (idempotent)" },
          "401": { $ref: "#/components/parameters/Unauthorized" },
          "403": { $ref: "#/components/parameters/Forbidden" },
          "404": { $ref: "#/components/parameters/NotFound" },
        },
      },
    },
  },
} as const;
