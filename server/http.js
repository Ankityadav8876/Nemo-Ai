const fail = (res, error, status = 400) => res.status(status).json({ error });
function handleError(err, req, res, next) {
  fail(
    res,
    err.status === 413
      ? "File or workspace too large."
      : "Unable to process this request.",
    err.status || 500,
  );
}
module.exports = { fail, handleError };
