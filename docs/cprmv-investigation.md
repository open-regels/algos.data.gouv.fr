# Using the CPRMV API as a source for the registry

Status: investigation, December 2026. Nothing in this document changes the code; it describes
what it would take for algos.data.gouv.fr to get its information on rule sets, services and
organisations from the CPRMV API, instead of, or alongside, the record files in `data/`.

## 1. Summary

**Verdict: not as a replacement today; yes as a complement, and as a target to grow towards.**

The registry and CPRMV already speak partly the same language: since contract ADR-0002 the record
uses CPRMV property names (`cprmv:validFrom`, `cprmv:validUntil`, `cprmv:method`,
`cprmv:isBasedOn`) and CPSV-AP ones (`cv:hasCompetentAuthority`, `cv:thematicArea`). The
CPRMV vocabulary also already acknowledges the French methods the registry uses (OpenFisca,
Catala, RegAlgo, Légifrance). What is missing is mostly on the API side, and partly outside what
CPRMV is meant to do.

What the **CPRMV API cannot provide easily** (details in section 6):

- **No catalogue.** The API resolves one rule set from a reference you already know. It has no
  endpoint that lists or searches rule sets, organisations or services. The registry's catalogue
  page is exactly such a list. The roadmap plans listings along specific relations (the rule sets
  based on a given one; one organisation's rule sets through a publishing node), but not a general
  catalogue.
- **No French sources yet.** The API fetches from Dutch and EU publication repositories (BWB,
  CVDR, DSO, Operaton, EU Cellar…). OpenFisca, Catala, RegAlgo and Légifrance are described in the
  vocabulary but have no implementation in the API. Publicodes is not acknowledged at all.
- **Organisation and service registers are stubs.** The competent authority is often a label
  rather than an identifier. Planned for 0.4.4 (December 2026).
- **Catalogue-specific information is outside CPRMV's scope**: input/output JSON schemas, sample
  input, entry point, code openness, pinned commit, thematic area, human-readable title and
  description, and the calculation service.

What the **front end is missing** to use CPRMV (details in section 5):

- A data source other than files: today `core` validates JSON files at build time, and nothing can
  read a remote source or RDF.
- A list of what to fetch, since the API cannot enumerate.
- A mapping from CPRMV (full-IRI keys, versioned namespaces, method IRIs) to the record and its
  presenters.
- A policy for an unreachable API during a static build.
- Pages for organisations and services, if those become first-class objects.

**Recommended path** (section 7): first publish the registry's own records as CPRMV (JSON-LD),
which is cheap and was already anticipated by ADR-0002; then enrich records by reference from the
CPRMV API (legal bases, competent authority); and plan a fully CPRMV-backed registry only once
the API offers a catalogue endpoint and French methods. Section 7 lists concrete requests for the
CPRMV roadmap.

## 2. CPRMV in brief

### 2.1 The vocabulary

The **Core Public Rule Management Vocabulary** (CPRMV) is an RDF vocabulary for describing public
rules: the rule sets governments publish, the methods those rules are written, published,
referenced and executed with, and the links between them. It extends the EU Core Public Service
Vocabulary (CPSV-AP). It is maintained at ICTU, its 0.4.0 draft was published by the Dutch
Ministry of the Interior, and [Regels Overheid NL](https://regels.overheid.nl) is its Dutch portal.

**It is a draft.** The current versions are 0.4.3 (stable API) and 0.4.4 (in acceptance, due
21 December 2026). Terms can still change between minor versions, and the namespace IRI contains
the version (`https://standaarden.open-regels.nl/standards/cprmv/0.4.4#`).

The main concepts (from `rdf/0.4.4/cprmv.ttl` and the shapes in `rdf/0.4.4/cprmv.shacl.ttl` of the
[cprmv repository](https://github.com/open-regels/cprmv)):

| Concept | What it is | Rules in the SHACL shape |
|---|---|---|
| `cprmv:RuleSet` | A set of rules as published: a law, a regulation, a decision model, a program. The registry's "fiche" describes one. | `cprmv:id` (1..n), `cprmv:validFrom` (exactly 1), `cprmv:validUntil` (0..1), `cprmv:publishedOn` (0..1), `cprmv:isOutputOf` a `cpsv:PublicService` (1..n), `cprmv:hasMethod` a `cprmv:RuleMethod` (1..n), `cprmv:isBasedOn` other rule sets (0..n), `cprmv:comment` (0..n) |
| `cprmv:Rule` | One identifiable part of a rule set (an article, a paragraph, a decision table row), nested through `cprmv:hasPart`. | `cprmv:id`, optional `cprmv:definition` (the text or formal content), `cprmv:sourcequote`, `cprmv:isBasedOn` |
| `cprmv:isBasedOn` | "Is the formalisation of": a rule set (or rule) points to the rule sets it implements. A decision model is based on a law article; the law article may be based on a parliamentary document. This is the traceability chain CPRMV is built around. | |
| `cprmv:isOutputOf` → `cpsv:PublicService` | The public service that produced the rule set, which carries the competent authority (`cv:hasCompetentAuthority`, CPSV-AP). | |
| `cprmv:RuleMethod` | A method used with a rule set: how it was formalised (Catala, OpenFisca, DMN), serialised (XML, JSON), published (Légifrance, BWB), referenced (ELI, Juriconnect), executed or tested. Each method is an identified resource with a documentation page. | `cprmv:id`, `cprmv:methodKind` (1..n) |
| Method kinds | Since 0.4.4, a SKOS concept scheme (`cprmv:MethodKinds`): analysis, formalisation, serialisation, codification, execution, explanation, test, publication, reference, organisation register, service register. A method can have several kinds. | |
| Echelons | A concept scheme (`cprmv:Echelons`: natural, semantic, ontologic, logic, operable, support) for how far a method refines rules from legal text towards executable code (`cprmv:refinesFrom`, `cprmv:refinesTowards`). | |
| Organisation and service registers | `cprmv:OrganisationRegister`, `cprmv:ServiceRegister`, `cprmv:OrganisationCatalog`, `cprmv:ServiceCatalog`, `cprmv:AcknowledgedOrganisation`, `cprmv:AcknowledgedService`: where the authoritative list of organisations and services lives, and how a rule set is tied to them. | |
| Explanation, tests, decisions | `cprmv:Explanation`, `cprmv:TestCase`, `cprmv:TestSet`, `cprmv:Decision`, `cprmv:Case`: declared in the vocabulary, not used by the API. | |

Methods relevant to the French registry that the vocabulary already describes (folders under
`rdf/0.4.4/methods/`): `openfisca` (with `method.ttl`), `catala` (with `method.ttl`), `regalgo`
("an experimental French formalisation and codification method", with an example
`droite-vote-example.py` that corresponds to the registry's `droitVote` record), and `legifrance`
(a README only). There is no `publicodes` method.

### 2.2 The CPRMV Rules Serve API

The API (FastAPI, `serve_api/src/serve.py`) takes a **reference** to an official publication,
fetches it from its repository, transforms it into a CPRMV knowledge graph and returns it, or a
selected part of it.

| Instance | URL | Version |
|---|---|---|
| Stable | https://cprmv.open-regels.nl (alias https://cprmv.open-rules.eu) | 0.4.3 |
| Acceptance | https://acc.cprmv.open-regels.nl | 0.4.4 |

Endpoints:

| Endpoint | What it does |
|---|---|
| `GET /rules/{rule_id_path}` | The rule set identified by the first segment, narrowed to the rule at the path (comma-separated by default): `/rules/BWBR0015703,Artikel 20,lid 1`. Formats: `cprmv-json` (the default, a nested readable layout), `json-ld`, `turtle`, `n3`, `xml`. An optional `unformat` pattern extracts named values from a rule's text. |
| `GET /raw/{rule_id_path}` | The original publication, untransformed. |
| `GET /ref?reference=…` | Redirects another kind of reference (ELI, Juriconnect, a CPRMV API URL) to the matching `/rules` call. |
| `GET /methods`, `GET /{version}/methods/{name}` | The method definitions as RDF, for the current version and the released ones. |
| `/respec/` | The specification, including every acknowledged method. |
| `/mcp` | The same endpoints as an MCP server, for AI tools. |
| `/health` | Version and build of the running instance. |

The API recognises which repository a reference belongs to by its format (each publication method
declares an id format), so references are repository-specific: `BWBR…` for national Dutch law,
`CVDR…` for local Dutch regulations, a CELEX/ELI for EU law, and so on. Publication methods with an
implementation in `serve_api/methods/`: `bwb` and `cvdr` (via `repository_overheid_nl` and
`frbr_sru`, which also finds the version valid at a date), `eucellar`/`fmx4` (EU law), `dso`/`sttr`
(Dutch environment and planning rules), `operaton`/`open_regels_nl` (DMN decision models on an
Operaton engine), `iou` (rules from the IOU architecture), and `roo` (the Dutch register of
government organisations, as a source of organisation data).

A real response, shortened (stable API, `GET /rules/BWBR0015703,Artikel 20`, the Dutch
Participation Act; keys are full IRIs, `cprmv:` abbreviated here for readability):

```json
{
  "rdf:type": "cprmv:RuleSet",
  "cprmv:id": "BWBR0015703_2026-07-01_0",
  "cprmv:validFrom": "2026-07-01",
  "cprmv:hasMethod": "https://cprmv.open-regels.nl/0.4.3/methods/bwb",
  "cprmv:isOutputOf": {
    "rdf:type": "http://purl.org/vocab/cpsv#PublicService",
    "cprmv:id": "https://identifier.overheid.nl/tooi/id/upl/bwb/BWBR0015703",
    "cprmv:providedBy": {
      "http://standaarden.overheid.nl/owms/terms/authority": "Sociale Zaken en Werkgelegenheid"
    }
  },
  "cprmv:hasPart": {
    "Artikel 20": {
      "rdf:type": "cprmv:Rule",
      "cprmv:id": "Artikel 20",
      "cprmv:hasPart": {
        "lid 1": {
          "rdf:type": "cprmv:Rule",
          "cprmv:id": "lid 1",
          "cprmv:definition": "Voor belanghebbenden jonger dan 21 jaar zonder ten laste komende kinderen is de norm per kalendermaand, indien het betreft:"
        }
      }
    }
  }
}
```

Note what is there and what is not: validity, method, service and authority (here a **label**, not
an organisation identifier), and the text of each rule. There is no title in the registry's sense,
no description, no thematic area and no input or output schema.

### 2.3 Implemented, planned, or only in the vocabulary

From `ROADMAP.md` (which states it can change without notice) and the code on `acc`:

| Capability | State |
|---|---|
| Fetch and transform a rule set from BWB, CVDR, EU Cellar, DSO/STTR, Operaton, IOU | Implemented |
| Version valid at a date (BWB/CVDR) | Implemented |
| MCP endpoint | Implemented |
| Method kinds as soft types, governance layering of method configuration (local, national, EU, world) | 0.4.4, December 2026 (acceptance now) |
| Always a service with the correct competent authority, for every method | Planned 0.4.4 |
| Use organisation and product/service catalogue information in references to `/rules` | Planned 0.4.4. The classes exist (`serve_api/methods/OrganisationRegister.py`, `ServiceRegister.py`), but every lookup returns an empty result |
| Methods for Catala, RegelSpraak, OpenFisca, Légifrance, MC/DC | Planned 0.4.4. Described in the vocabulary, no API implementation |
| Automatically find `isBasedOn` links (ref2link); navigate them in both directions ("all rule sets based on this one") | Planned 0.4.4 |
| Caching of fetched rule sets, with automatic re-fetching of new versions | Planned 0.4.5, Q1 2027 |
| The API as a **publishing node** for one organisation's back office, registered as its publication repository, with rule sets signed with the competent authority's key | Planned 0.4.5, Q1 2027 |
| Explanation, test sets, decisions | Vocabulary only |
| Listing along a relation: the rule sets based on a given rule set, and the reverse | Planned 0.4.4 |
| Listing one organisation's rule sets, through an API instance hosted as that organisation's publishing node | Implied by the publishing node, 0.4.5 |
| A general listing or search of rule sets across organisations | Neither implemented nor on the roadmap |

## 3. How the registry gets its data today

1. A record is a JSON file in `data/<organisation>/<…>/<name>.json`, validated against
   `contract/schema.json` (version 0.5.0).
2. At build time, `web/modules/records.ts` registers the record folder (option `records.dir`) as a
   Nitro server asset; `web/server/utils/registry.ts` reads every `.json` file and passes them to
   `buildRegistry` from `core/src/registry.ts`, which validates each one and checks that `@id` and
   `dct:identifier` are unique. One invalid record stops the build.
3. The server routes `web/server/api/records/index.get.ts` and `[identifier].get.ts` turn the
   registry into view models through the presenters in `web/catalogue/`, and `nuxt generate`
   pre-renders every page (ADR-0004: static site, no server running).
4. `/registry.json` (`web/server/routes/registry.json.get.ts`) publishes the schema version and all
   validated records, for machines.
5. Calculation is separate: `web/calculation/service.ts` calls an external calculation service
   (`GET {service}/public/catalog/{rule}` for the input and output schemas, `POST
   {service}/public/execute/{rule}` to compute), used by `UiRuleForm` and the `<rule-form>` element.
   The service address is passed in by the page; it is not part of the record.

The CPRMV alignment so far (contract ADR-0002) is in the **names**: keys reuse the vocabulary's
predicate names, but the record is plain JSON Schema, with no `@context` and no JSON-LD.
ADR-0002 lists its own limits: values are approximated as strings where the vocabularies expect
identified concepts (`cv:thematicArea`, `cprmv:method`), ELI's three levels are flattened, and six
properties have no vocabulary equivalent. It explicitly leaves a JSON-LD export open as the next
step.

## 4. Field by field

"From the API today" means: can the registry get this value from the CPRMV API for one of its
records, now.

| Record field | CPRMV / API equivalent | From the API today |
|---|---|---|
| `@id` | The rule set's IRI | Partial: rule sets are often blank nodes with a `cprmv:id`; there is no stable canonical IRI per rule set version |
| `dct:identifier` | `cprmv:id` of the RuleSet (`BWBR0015703_2026-07-01_0`) | Partial: the API's id includes the version date, while the registry's identifier is meant to stay the same across versions |
| `schema:version` | Validity dates; no semver | No. CPRMV identifies versions by date, not semver |
| `dct:title` (fr, en) | None; `cprmv:id` and `cprmv:comment` (language-tagged) | No. There is no human-readable title. Language tags are mostly `nl` |
| `dct:description` | `cprmv:comment` (optional) | No, in practice |
| `cprmv:validFrom` / `cprmv:validUntil` | Same terms | Yes, for supported sources. CPRMV requires `validFrom`; the record allows `null` |
| `dct:subject` | None | No |
| `dct:source` | The publication URL, via the publication method; `cprmv:isBasedOn` to the publication in `core_json` | Partial: points to the official publication, not to a code repository |
| `source_commit` | None | No (a `git` method exists in the vocabulary, but no API implementation) |
| `dct:created` / `dct:modified` | `cprmv:publishedOn` (optional) | No: these describe the record, which CPRMV does not model |
| `cv:hasCompetentAuthority` (`@id`, `skos:prefLabel`) | `cprmv:isOutputOf` → `cpsv:PublicService` → authority | Partial: often an OWMS **label** (`"Sociale Zaken en Werkgelegenheid"`) rather than an organisation IRI; `roo` gives a TOOI IRI. "Always the right competent authority" is planned for 0.4.4 |
| `cv:thematicArea` | None in CPRMV (CPSV-AP has it on the service) | No |
| `cprmv:method` (`publicodes`/`openfisca`/`catala`/`other`) | `cprmv:hasMethod` → a method IRI such as `…/0.4.4/methods/openfisca`, with kinds | Partial: the API returns the method for its own sources. The IRIs for OpenFisca and Catala exist; Publicodes has none; `other` has no equivalent |
| `cprmv:isBasedOn` (`eli:title`, `schema:url`) | `cprmv:isBasedOn` → another RuleSet, resolvable through `/rules` or `/ref` (ELI, Juriconnect) | Partial: available for Dutch and EU law; French legal texts (Légifrance ELI) are not resolvable yet |
| `input_schema`, `output_schema`, `sample_input` | None. `cprmv:Parameter` is something else: a rule holding a value that often changes (an amount, a date), not an input | No, and outside CPRMV's intent as it stands |
| `entrypoint` | Closest is an execution method; ADR-0002 already notes CPRMV identifies methods, not their parameters | No |
| `source_openness` | None | No |

## 5. What the front end is missing

1. **A source other than files.** `buildRegistry` takes a list of `{ path, content }` files and
   `web/server/utils/registry.ts` reads them from server assets. A CPRMV source would need an
   adapter (in `core`, or a pipeline step as the architecture already plans with `pipeline/`)
   that fetches rule sets and produces the same records, or a second input that merges with them.
2. **A list of what to fetch.** The API cannot enumerate rule sets, so the registry needs its own
   seed: a list of references per record (for example `BWBR0015703`, or later a Légifrance ELI).
   In practice that list is the record files themselves, which is why section 7 recommends
   enrichment over replacement.
3. **Reading RDF.** Responses use full IRIs as keys, and the namespace changes with every
   vocabulary version (`…/cprmv/0.4.3#` on stable, `…/0.4.4#` on acceptance). The adapter has to
   read JSON-LD (or Turtle) with a context, and accept more than one CPRMV version, rather than
   match strings. Nothing in `core` or `web` reads RDF today.
4. **A mapping to the record.** Presenters (`web/catalogue/record.ts`, `facets.ts`, `labels.ts`)
   expect the record's closed enumerations. Method IRIs would need a mapping to
   `cprmv:method` values (and Publicodes would stay `other`), and an authority IRI would need a
   label for the "Organisme" facet.
5. **Build-time failure policy.** ADR-0004 generates the site statically; a build that calls the
   API depends on its availability and speed (each `/rules` call fetches the original publication;
   caching only arrives in 0.4.5). The registry has to decide whether an unreachable API fails the
   build, falls back to the last fetched copy, or skips enrichment, and a pipeline step that stores
   fetched results in `data/` is the safer place for the network calls.
6. **Organisations and services as pages.** The site has a catalogue and a page per record. If
   organisations and services come from registers, they become objects of their own (a page per
   organisation listing its rule sets); no route or view exists for that.
7. **The calculation contract.** `UiRuleForm` gets inputs and outputs from the calculation
   service, not from CPRMV. That stays as it is; CPRMV has no equivalent of `/public/catalog` or
   `/public/execute`.

## 6. What the CPRMV API cannot easily provide

**Intended, but not implemented yet:**

- **French publication and formalisation sources.** OpenFisca, Catala and Légifrance are on the
  0.4.4 roadmap and described in the vocabulary; RegAlgo is described with an example. None has
  API code yet, and the roadmap date (21 December 2026) is ambitious for all of them. Publicodes is
  neither described nor planned.
- **Organisation and service registers.** The classes exist but return nothing. For France the
  natural register would be the
  [Annuaire de l'administration](https://lannuaire.service-public.fr/) or the SIRENE identifiers;
  only the Dutch ROO is modelled.
- **Authority as an identifier**, for every method: planned for 0.4.4.
- **Navigating `isBasedOn`** in both directions, and finding links automatically: planned for
  0.4.4.
- **Caching and version tracking**: planned for 0.4.5 (Q1 2027).
- **Publishing node**: an API instance hosted for one organisation, serving that organisation's
  rule sets from its back office: planned for 0.4.5. This is the feature closest to "a registry
  fed by CPRMV", but per organisation.

**Not intended, as CPRMV stands today:**

- **A general catalogue or search endpoint.** The API is a resolver: given a reference, it returns
  the rule set; the planned listings follow one relation or one organisation. Listing everything a country publishes is the role of a register or a portal (in the
  Netherlands, regels.overheid.nl), which a catalogue endpoint or the publishing-node feature
  could feed. This is a question to put to the CPRMV maintainers, not a given.
- **Catalogue-specific metadata**: human-readable titles and descriptions per language, thematic
  area, tags, code openness, pinned commit, record dates.
- **Execution contracts**: JSON Schemas for inputs and outputs, sample inputs, entry points and
  an execution service. CPRMV acknowledges execution methods, but not how to call them.

## 7. Options and recommended path

**A. Publish the registry's records as CPRMV (recommended first step).** Add a JSON-LD
`@context` for the record (or an export next to `/registry.json`) that resolves the existing keys
to their IRIs: `cprmv:validFrom`, `cprmv:isBasedOn`, `cv:hasCompetentAuthority`, and so on. Map
`cprmv:method` to method IRIs (`…/methods/openfisca`, `…/methods/catala`, `…/methods/regalgo`) and
wrap the authority in a `cpsv:PublicService` through `cprmv:isOutputOf`. Validate the output
against `cprmv.shacl.ttl`. This is cheap, ADR-0002 anticipated it, and it makes the registry a
source that CPRMV tooling (and regels.overheid.nl) can read, rather than a consumer waiting on the
API. Gaps found along the way (for example `validFrom: null`, which CPRMV forbids) go back as
contract issues.

**B. Enrich records from the API, by reference (hybrid).** Keep the record files as the list and
as the home of catalogue-specific fields. Add optional references (for example a CPRMV API
reference next to each `cprmv:isBasedOn` entry, and an organisation identifier) and let a pipeline
step resolve them: the text of the legal basis, its validity, the competent authority. This works
today for Dutch and EU sources and becomes useful for France once Légifrance is supported. It
needs the adapter, mapping and failure policy from section 5, at a small scale.

**C. A CPRMV-backed registry.** Records come from CPRMV API instances and registers; the
registry keeps only what CPRMV does not model. This depends on items that are not implemented:
a catalogue or listing endpoint (or the publishing node), the French methods, and a French
organisation register. It is a target for 2027, not a project to start now.

**Requests for the CPRMV roadmap**, which would make B and C feasible:

1. A listing endpoint: the rule sets known to an instance, filterable by organisation, service
   and method (or the publishing node with such a listing).
2. A Légifrance publication method that resolves French ELI references, so French legal bases
   can be fetched and linked.
3. OpenFisca and Catala as implemented methods: read a variable or a program from its repository
   at a commit, with its legal references.
4. A Publicodes method definition.
5. A French organisation register (Annuaire de l'administration or SIRENE) behind
   `OrganisationRegister`.
6. Stable, versioned IRIs for rule sets, so a record's `@id` can point at one.
7. A stable JSON-LD context for API output, so consumers do not depend on the version in the
   namespace.

## 8. Open questions

For the registry team:

- Is interoperability with CPRMV a goal for 2027, or documentation only (as ADR-0002 states)?
  Option A is the cheapest test of that.
- Should records keep their own `dct:identifier` and semver, or adopt CPRMV's date-based
  versions?
- Which register identifies French organisations in the record (`cv:hasCompetentAuthority/@id`
  currently holds GitHub URLs such as `…/openfisca-france#organisation`)?
- Is a build that depends on a remote API acceptable under ADR-0004, or should all network calls
  happen in a pipeline step that writes to `data/`?

For the CPRMV maintainers:

- Is a catalogue or listing endpoint within the API's intended scope, or does that belong to a
  register or portal?
- Are the 0.4.4 French methods (OpenFisca, Catala, Légifrance) still due in December, and which
  first?
- Should CPRMV ever describe the inputs and outputs of an executable rule set, or does that stay
  with execution services?
- How will the version in the namespace IRI be handled for consumers once 0.4.4 is stable?
