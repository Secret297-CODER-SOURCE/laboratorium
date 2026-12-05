import * as explorer from '../services/osint-explorer.service.js';

export function studentCatalog(_req, res) {
  res.json({ datasets: explorer.catalogForStudent() });
}

export async function studentSearch(req, res) {
  const { query, datasetIds, limit } = req.body || {};
  const result = await explorer.searchDatasets({ query, datasetIds, limit });
  res.json(result);
}

export async function studentRecord(req, res) {
  res.json({ record: await explorer.getRecord(req.params.datasetId, req.params.recordId) });
}

export function listInvestigations(req, res) {
  res.json({ investigations: explorer.listInvestigations(req.user.id) });
}

export function getInvestigation(req, res) {
  res.json({ investigation: explorer.getInvestigation(req.user.id, req.params.id) });
}

export function createInvestigation(req, res) {
  res.status(201).json({ investigation: explorer.createInvestigation(req.user.id, req.body || {}) });
}

export function saveInvestigation(req, res) {
  res.json({ investigation: explorer.saveInvestigation(req.user.id, req.params.id, req.body || {}) });
}

export function deleteInvestigation(req, res) {
  res.json(explorer.deleteInvestigation(req.user.id, req.params.id));
}

export function adminList(_req, res) {
  res.json({
    datasets: explorer.listDatasets({ includeFailed: true }),
    inbox: explorer.listInbox(),
  });
}

export function adminRename(req, res) {
  res.json({ dataset: explorer.renameDataset(req.params.id, req.body || {}) });
}

export function adminDelete(req, res) {
  res.json(explorer.deleteDataset(req.params.id));
}

export function adminUpload(req, res) {
  const job = explorer.enqueueUpload(req.file, {
    name: req.body?.name,
    description: req.body?.description,
  });
  res.status(202).json({ job });
}

export function adminImportInbox(req, res) {
  const job = explorer.enqueueInboxFile(req.body?.filename, {
    name: req.body?.name,
    description: req.body?.description,
  });
  res.status(202).json({ job });
}

export async function adminIngestLocal(_req, res) {
  const result = await explorer.ingestLocalDumps();
  res.status(202).json(result);
}

export function adminJob(req, res) {
  res.json({ job: explorer.getJob(req.params.id) });
}

export async function adminPreview(req, res) {
  const source = await explorer.previewInboxFile(req.query.filename || req.body?.filename);
  res.json({
    encoding: source.encoding,
    delimiter: source.delimiter,
    hasHeader: source.hasHeader,
    columns: source.columns,
    preview: source.preview,
    original_filename: source.original_filename,
  });
}
