# Client Site Environment Matrix

This is the account/site registration and environment checklist for the ECO client Pages sites. The Pages sites use one shared GitHub sign-in Worker; do not create or store a separate OAuth secret for each client.

## New client onboarding workflow

```mermaid
flowchart TD
    A["Create GitHub account and Pages repository"] --> B["Choose the exact HTTPS Pages origin and site ID"]
    B --> C["Register origin and owner in Worker SITE_OWNER_BY_ORIGIN"]
    C --> D["Register account and repository in Worker PUBLIC_BADGE_ACCOUNTS"]
    B --> E["Register site ID, GitHub login, origin, and repo owner in ECO public-contribution-sites"]
    B --> F["Add account to each maintained SocialFollowWidget NETWORK_SITES list"]
    B --> G["Set only optional Pages Actions variables used by that repo"]
    D --> H["Deploy shared Worker"]
    E --> I["Deploy ECO app"]
    F --> J["Build and deploy Pages site"]
    G --> J
    H --> K["Verify OAuth, CORS, badges, and contributions"]
    I --> K
    J --> K
```

## Sign-in and public data flow

```mermaid
flowchart LR
    subgraph ClientLogin["Client Pages GitHub sign-in"]
        Visitor["Visitor"] --> Pages["Client GitHub Pages site"]
        Pages -->|"Sign in with GitHub"| Worker["Shared Cloudflare auth Worker"]
        Worker -->|"OAuth authorization"| GitHub["GitHub"]
        GitHub -->|"OAuth callback"| Worker
        Worker --> D1["Cloudflare D1 AUTH_DB"]
        Worker -->|"Return to site with auth session"| Pages
        Pages -->|"Social overview / follow requests"| Worker
    end

    subgraph PublicData["Public badge and contribution data"]
        Pages -->|"client-badges / client-contributions"| EcoAPI["ECO app API at 0661619230.com"]
        EcoAPI --> EcoDB["ECO account database"]
        EcoAPI --> GitHubAPI["GitHub public profile and contribution APIs"]
        EcoDB --> Badge["Registered-account badge status"]
        GitHubAPI --> Badge
    end

    subgraph EcoLogin["Separate ECO app sign-in"]
        EcoVisitor["Visitor"] --> EcoSite["ECO app at 0661619230.com"]
        EcoSite -->|"ECO OAuth callback"| GitHub
        GitHub --> EcoSite
        EcoSite --> EcoDB
    end
```

The two sign-in flows are separate: client Pages use the shared Worker callback; the ECO app uses `https://0661619230.com/api/auth/oauth/github/callback`.

## Client accounts and sites

| Client/site ID | GitHub account | Pages URL | GitHub repository | Per-site login environment |
| --- | --- | --- | --- | --- |
| `0661619230` | `0661619230` (ECO contribution site ID) | [Project page](https://simoouahbighalinoa.github.io/0661619230.github.io/) | [simoouahbiGHALINOA/0661619230.github.io](https://github.com/simoouahbiGHALINOA/0661619230.github.io) | Shared Worker; no client secret. The hosting origin is owned by `simoouahbiGHALINOA`; do not confuse the host owner with the ECO contribution site ID. |
| `ADALIGO` | `ADALIGO` | [adaligo.github.io](https://adaligo.github.io/) | [ADALIGO/ADALIGO.github.io](https://github.com/ADALIGO/ADALIGO.github.io) | Shared Worker; no client secret. |
| `ADAMGHALIOUAHBI` | `ADAMGHALIOUAHBI` | [adamghaliouahbi.github.io](https://adamghaliouahbi.github.io/) | [ADAMGHALIOUAHBI/AdamGhaliOuahbi.github.io](https://github.com/ADAMGHALIOUAHBI/AdamGhaliOuahbi.github.io) | Shared Worker; no client secret. |
| `brandysocialsae` | `brandysocialsae` | [brandysocialsae.github.io](https://brandysocialsae.github.io/) | [brandysocialsae/brandysocialsae.github.io](https://github.com/brandysocialsae/brandysocialsae.github.io) | Shared Worker; no client secret. |
| `KhadijaChahmoud` | `KhadijaChahmoud` | [khadijachahmoud.github.io](https://khadijachahmoud.github.io/) | [KhadijaChahmoud/KhadijaChahmoud.github.io](https://github.com/KhadijaChahmoud/KhadijaChahmoud.github.io) | Shared Worker; no client secret. |
| `KhadijaDaughter` | `KhadijaDaughter` | [khadijadaughter.github.io](https://khadijadaughter.github.io/) | [KhadijaDaughter/KhadijaDaughter.github.io](https://github.com/KhadijaDaughter/KhadijaDaughter.github.io) | Shared Worker; no client secret. |
| `KhadijaSon` | `khadijaSon` | [khadijason.github.io](https://khadijason.github.io/) | [khadijaSon/khadijaSon.github.io](https://github.com/khadijaSon/khadijaSon.github.io) | Shared Worker; no client secret. |
| `Marociasong` | `Marociasong` | [marociasong.github.io](https://marociasong.github.io/) | [Marociasong/Marociasong.github.io](https://github.com/Marociasong/Marociasong.github.io) | Shared Worker; no client secret. |
| `NoaOuahbi` | `NoaOuahbi` | [noaouahbi.github.io](https://noaouahbi.github.io/) | [NoaOuahbi/NoaOuahbi.github.io](https://github.com/NoaOuahbi/NoaOuahbi.github.io) | Shared Worker; no client secret. |
| `simoouahbi` | `simoouahbi` | [simoouahbi.github.io](https://simoouahbi.github.io/) | [simoouahbi/simoouahbi.github.io](https://github.com/simoouahbi/simoouahbi.github.io) | Shared Worker; no client secret. |
| `simoouahbiGHALINOA` | `simoouahbiGHALINOA` | [simoouahbighalinoa.github.io](https://simoouahbighalinoa.github.io/) | [simoouahbiGHALINOA/simoouahbiGHALINOA.github.io](https://github.com/simoouahbiGHALINOA/simoouahbiGHALINOA.github.io) | Shared Worker; no client secret. |
| `ECOSYSTEM-0661619230` | `ECOSYSTEM-0661619230` | [ecosystem-0661619230.github.io](https://ecosystem-0661619230.github.io/) | [ECOSYSTEM-0661619230/ECOSYSTEM-0661619230.github.io](https://github.com/ECOSYSTEM-0661619230/ECOSYSTEM-0661619230.github.io) | Shared Worker; no client secret. The local site copy currently has no Pages workflow. |

The `https://0661619230.github.io` user-page URL was reported as not found. The numeric account's project site is hosted under `simoouahbighalinoa.github.io`; its host-owner mapping and ECO contribution site ID are distinct.

## Comic-strip setup walkthroughs

Follow the panels from left to right. In every diagram, “confirm/add registry” means the exact site origin and login must be in the Worker, the site ID must be in the ECO app registry, and the account must be in `NETWORK_SITES`. Existing sites should already be registered; add entries only when they are missing or when creating a new client.

### 1. Numeric account project site — `0661619230`

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @simoouahbiGHALINOA to manage this repo"]) --> B["📦 2. Open repo<br/>simoouahbiGHALINOA/0661619230.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: simoouahbighalinoa.github.io/0661619230.github.io/"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use the shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>ECO site ID is 0661619230; host owner is Simo"]
    F --> G["🚀 7. Build and deploy<br/>Use this repo's Pages workflow"]
    G --> H(["✅ 8. Test<br/>Open the project URL; test GitHub sign-in and public data"])
    H --> X["💬 If broken<br/>Check origin mapping and ECO site ID"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 2. ADALIGO

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @ADALIGO"]) --> B["📦 2. Open repo<br/>ADALIGO/ADALIGO.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: adaligo.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @ADALIGO in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 3. ADAMGHALIOUAHBI

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @ADAMGHALIOUAHBI"]) --> B["📦 2. Open repo<br/>ADAMGHALIOUAHBI/AdamGhaliOuahbi.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: adamghaliouahbi.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @ADAMGHALIOUAHBI in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 4. brandysocialsae

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @brandysocialsae"]) --> B["📦 2. Open repo<br/>brandysocialsae/brandysocialsae.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: brandysocialsae.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @brandysocialsae in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 5. KhadijaChahmoud

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @KhadijaChahmoud"]) --> B["📦 2. Open repo<br/>KhadijaChahmoud/KhadijaChahmoud.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: khadijachahmoud.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @KhadijaChahmoud in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 6. KhadijaDaughter

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @KhadijaDaughter"]) --> B["📦 2. Open repo<br/>KhadijaDaughter/KhadijaDaughter.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: khadijadaughter.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @KhadijaDaughter in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 7. KhadijaSon

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @khadijaSon"]) --> B["📦 2. Open repo<br/>khadijaSon/khadijaSon.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: khadijason.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @khadijaSon in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 8. Marociasong

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @Marociasong"]) --> B["📦 2. Open repo<br/>Marociasong/Marociasong.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: marociasong.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @Marociasong in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 9. NoaOuahbi

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @NoaOuahbi"]) --> B["📦 2. Open repo<br/>NoaOuahbi/NoaOuahbi.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: noaouahbi.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @NoaOuahbi in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 10. simoouahbi

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @simoouahbi"]) --> B["📦 2. Open repo<br/>simoouahbi/simoouahbi.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: simoouahbi.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @simoouahbi in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 11. simoouahbiGHALINOA

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @simoouahbiGHALINOA"]) --> B["📦 2. Open repo<br/>simoouahbiGHALINOA/simoouahbiGHALINOA.github.io"]
    B --> C["🌐 3. Check Pages<br/>URL: simoouahbighalinoa.github.io"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @simoouahbiGHALINOA in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

### 12. ECOSYSTEM-0661619230

```mermaid
flowchart LR
    A(["🎬 1. Sign in<br/>Use @ECOSYSTEM-0661619230"]) --> B["📦 2. Open repo<br/>ECOSYSTEM-0661619230/ECOSYSTEM-0661619230.github.io"]
    B --> C["🌐 3. Add Pages workflow<br/>This local copy has no pages.yml yet; deploy from GitHub Actions"]
    C --> D["⚙️ 4. Set optional Actions vars<br/>Use shared Worker value from the table above"]
    D --> E["🔒 5. Keep it safe<br/>No per-site OAuth secret; VITE values are public"]
    E --> F["🧩 6. Confirm registrations<br/>Origin + @ECOSYSTEM-0661619230 in Worker, ECO registry, and NETWORK_SITES"]
    F --> G["🚀 7. Build and deploy<br/>Run the new Pages workflow; wait for green checks"]
    G --> H(["✅ 8. Test<br/>Open site; try GitHub sign-in, badges, and contributions"])
    H --> X["💬 If broken<br/>Check origin, site ID, and API responses"]
    classDef panel fill:#fff1c7,stroke:#bd7200,stroke-width:2px,color:#282018
    classDef step fill:#e9f4ff,stroke:#3476a8,stroke-width:2px,color:#172a38
    classDef done fill:#e5f8e9,stroke:#378149,stroke-width:2px,color:#18351e
    classDef note fill:#ffe5e5,stroke:#b33,stroke-width:2px,color:#401818
    class A panel
    class B,C,D,E,F,G step
    class H done
    class X note
```

## Pages build variables and secrets

Set these in a repository's **Settings → Secrets and variables → Actions** only when its workflow uses them. `VITE_*` variables are embedded in public JavaScript and must never contain secrets.

| Name | Value | Scope / purpose | Required? |
| --- | --- | --- | --- |
| `VITE_FAMILY_AUTH_API_URL` | `https://simoouahbi-family-auth.simoouahbi-412.workers.dev` | Shared GitHub sign-in/social Worker URL. | Optional override; the site code has this default. |
| `VITE_API_BASE_URL` | `https://0661619230.com` | ECO API base for features such as profile clicks. | Optional; only for sites using those features. |
| `VITE_MUSIC_SYNC_URL` | That site's deployed music Worker URL. | Music sync feature. | Optional; per site. |
| `VITE_INSTAGRAM_WORKER_URL` | That site's deployed Instagram Worker URL. | Instagram automation feature. | Optional; only where used. |
| `VITE_REDDIT_WORKER_URL` | That site's deployed Reddit Worker URL. | Reddit automation feature. | Optional; only where used. |
| `GITHUB_TOKEN` | Supplied automatically by GitHub Actions. | Workflow API access and Pages deployment. | Do not create manually. |
| `GITHUB_PAT` | Store the account-owned token as a repository Actions secret; never put its value in this file. | Contribution-feed workflow; it falls back to `GITHUB_TOKEN`. | Optional. |
| `SEMGREP_APP_TOKEN`, `SEMGREP_DEPLOYMENT_ID` | Store as repository Actions secrets if that repository's Semgrep workflow requires them. | Semgrep reporting only; not login. | Optional and workflow-specific. |

The ECOSYSTEM site copy has no `.github/workflows/pages.yml` at this inventory, so GitHub Actions variables are not consumed by that copy until a Pages workflow is added.

## Shared Cloudflare Worker

| Setting | Configured value | Where |
| --- | --- | --- |
| Cloudflare account ID | `412129c771d1d128b3aa01c471123005` | `wrangler.jsonc`; deploy only when `wrangler whoami` confirms this account. |
| Worker name / API URL | `simoouahbi-family-auth` / `https://simoouahbi-family-auth.simoouahbi-412.workers.dev` | Worker config and client-site default. |
| `AUTH_DB` | D1 database `simoouahbi-family-auth`, ID `885fc5c8-bc11-41ff-8353-bd83d3755fe5` | `wrangler.jsonc` D1 binding. |
| `GITHUB_CLIENT_ID` | `Ov23liGzMK5Ltnm6Aa02` | Non-secret Worker `vars` in `wrangler.jsonc`. |
| `GITHUB_CALLBACK_URL` | `https://simoouahbi-family-auth.simoouahbi-412.workers.dev/auth/github/callback` | Non-secret Worker `vars` in `wrangler.jsonc`; register this exact callback on the shared OAuth app. |
| `ECO_PUBLIC_MEMBER_GITHUB_LOGINS` | Currently `simoouahbi` | Worker `vars`; add only with the member's consent. It is not the ECO database registration list. |
| `GITHUB_CLIENT_SECRET` | Secret value is not recorded here. | Required Cloudflare Worker Secret; set with Wrangler or the Cloudflare dashboard. |
| `GITHUB_ORGANIZATION_MEMBERS_TOKEN` | Secret value is not recorded here. | Optional Worker Secret for private organization-member checks; token needs `read:org`. |

One shared Worker OAuth app handles all listed Pages origins. Adding a client requires code registration, not a new per-client OAuth secret.

## ECO app server configuration

These settings belong to the server deployment at `0661619230.com`, not to individual Pages repositories.

| Environment name | Value / source | Required |
| --- | --- | --- |
| `APP_URL` | `https://0661619230.com` | Set in production. |
| `DATABASE_URL` | Production database connection string; keep secret. | Yes. |
| `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` | Generate and store strong secret values in the server's environment settings. | Yes. |
| `ENCRYPTION_KEY` | Generate and store a strong key (minimum 32 characters) in server environment settings. | Yes. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (or `GITHUB_ID`, `GITHUB_SECRET`) | Credentials for the ECO app's GitHub OAuth integration; keep the secret server-side. | Needed for GitHub sign-in/linking in the ECO app. |
| GitHub OAuth callback | `https://0661619230.com/api/auth/oauth/github/callback` | Register on the ECO app OAuth integration; separate from the Worker callback. |

The ECO badge is determined from the registered ECO account and its linked GitHub login. The Worker variable `ECO_PUBLIC_MEMBER_GITHUB_LOGINS` does not register an account in the ECO database.

## Registration checklist for each new client

| Step | Update |
| --- | --- |
| Shared Worker | Add the exact HTTPS origin and owner login in `SITE_OWNER_BY_ORIGIN`; add the account and repository to `PUBLIC_BADGE_ACCOUNTS`. For an organization project path, update `ORGANIZATION_PROJECT_SITE_OWNERS`. |
| ECO app | Add the site ID, GitHub username, canonical origin, and repository owner to `apps/ecosystem/src/lib/community/public-contribution-sites.ts` in `HYPERSCALE-ecosystem`. |
| Client-site UI | Add the account to `NETWORK_SITES` in each maintained `src/components/SocialFollowWidget.tsx` copy. |
| Build and deploy | Configure only the optional `VITE_*` variables used by that repository's workflow; deploy the Worker, ECO app, and Pages site. |
| Verify | Check Worker CORS for that exact origin, verify the account's GitHub identity, then check badges and the contribution endpoint for its site ID. A successful Pages build alone does not verify API registration. |

## Access status snapshot

As checked on 2026-12-24, Wrangler reported account `483ff1997f2149fbadefe06180840d6c`, not the configured Worker account `412129c771d1d128b3aa01c471123005`. The target Cloudflare dashboard returned an account/permission error. Do not deploy or alter secrets until the authenticated account has access to the configured account and `wrangler whoami` confirms the expected ID.
