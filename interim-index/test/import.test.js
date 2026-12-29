// runImport on small harvest pages: which records reach the index and which OAI ids
// are handed to postDeletes.
import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "fs"
import os from "os"
import path from "path"
import { runImport } from "../shared.js"

// One harvest page. records: [oaiId, catalogueId, "deleted"?]. The library's deletion
// markers carry the MARC record too.
function page(records) {
    const record = ([oaiId, id, status]) => `
    <record>
      <header${status ? ` status="${status}"` : ""}><identifier>${oaiId}</identifier><setSpec>DE-M36</setSpec></header>
      <metadata><record xmlns="http://www.loc.gov/MARC21/slim">
        <controlfield tag="001">${id}</controlfield>
        <datafield tag="245" ind1="0" ind2="0"><subfield code="a">Titel</subfield></datafield>
      </record></metadata>
    </record>`
    return `<OAI-PMH><ListRecords>${records.map(record).join("")}</ListRecords></OAI-PMH>`
}

// Runs the import over the given pages; limit puts it in test mode, so the cursor file
// is left alone.
async function importPages(t, pages) {
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "import-test-"))
    t.after(() => fs.rmSync(dataDir, { recursive: true }))
    pages.forEach((records, i) => fs.writeFileSync(path.join(dataDir, `page-${i}.xml`), page(records)))
    t.mock.method(console, "log", () => {})
    const indexed = [], deleted = []
    await runImport({
        targetUrl: "test", dataDir, limit: pages.length,
        postBatch: async docs => { indexed.push(...docs.map(doc => doc.id)) },
        postDeletes: async oaiIds => { deleted.push(...oaiIds) },
        finalize: async () => {},
    })
    return { indexed, deleted }
}

test("a deletion marker removes the record indexed before it", async t => {
    const { indexed, deleted } = await importPages(t, [
        [["oai:a", "AK1"], ["oai:b", "AK2"]],
        [["oai:a", "AK1", "deleted"]],
    ])
    assert.deepEqual(indexed, ["AK1", "AK2"])
    assert.deepEqual(deleted, ["oai:a"])
})

test("a record delivered again after its deletion marker stays in the index", async t => {
    const { indexed, deleted } = await importPages(t, [
        [["oai:a", "AK1", "deleted"], ["oai:b", "AK2", "deleted"]],
        [["oai:a", "AK1"]],
    ])
    assert.deepEqual(indexed, ["AK1"])
    assert.deepEqual(deleted, ["oai:b"])
})

test("the latest of several markers and records decides", async t => {
    const { deleted } = await importPages(t, [
        [["oai:a", "AK1", "deleted"]],
        [["oai:a", "AK1"]],
        [["oai:a", "AK1", "deleted"], ["oai:a", "AK1", "deleted"]],
    ])
    assert.deepEqual(deleted, ["oai:a"])
})
