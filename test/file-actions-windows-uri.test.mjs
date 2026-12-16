import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as fileActions from '../sidecars/panel/lib/file-actions.mjs';

function encodeDriveColon(uri, encodedColon = '%3A') {
  return uri.replace(/^file:\/\/\/([A-Za-z]):/, `file:///$1${encodedColon}`);
}

test('file-actions decodes percent-encoded Windows drive colons (%3A / %3a) in file:// URIs and leading-slash drive paths', () => {
  const expected = path.win32.resolve('c:\\Users\\dev\\My File.py');
  // VS Code / Antigravity encode the drive colon: file:///c%3A/... and file:///c%3a/...
  assert.equal(fileActions.resolveLocalFilePath('file:///c%3A/Users/dev/My%20File.py#L10-L20', { platform: 'win32' }), expected);
  assert.equal(fileActions.resolveLocalFilePath('file:///c%3a/Users/dev/My%20File.py', { platform: 'win32' }), expected);
  assert.equal(fileActions.resolveLocalFilePath('file://localhost/c%3A/Users/dev/My%20File.py', { platform: 'win32' }), expected);
  assert.equal(fileActions.resolveLocalFilePath('file:///c%3A/Users/dev/%E4%B8%AD%E6%96%87.py', { platform: 'win32' }), path.win32.resolve('c:\\Users\\dev\\中文.py'));
  // Existing raw-colon URI and already-decoded /c:/... paths keep resolving to the same Windows path
  assert.equal(fileActions.resolveLocalFilePath('file:///c:/Users/dev/My%20File.py', { platform: 'win32' }), expected);
  assert.equal(fileActions.resolveLocalFilePath('/c:/Users/dev/My File.py', { platform: 'win32' }), expected);

  // POSIX behavior unchanged
  assert.equal(fileActions.resolveLocalFilePath('file:///home/user/x.txt', { platform: 'linux' }), '/home/user/x.txt');
  assert.equal(fileActions.resolveLocalFilePath('file:///home/user/my%20file.txt', { platform: 'darwin' }), '/home/user/my file.txt');
  assert.equal(fileActions.resolveLocalFilePath('/home/user/x.txt', { platform: 'linux' }), '/home/user/x.txt');
});

test('file-actions resolves an existing Windows temp file through %3A / %3a encoded drive URIs and /c:/... paths', async (t) => {
  if (process.platform !== 'win32') {
    t.skip('Windows drive-letter URI resolution is only meaningful on win32 hosts');
    return;
  }
  const tmpDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'agy-cs-drive-')));
  const sampleFile = path.join(tmpDir, 'hello world.py');
  fs.writeFileSync(sampleFile, 'print(1)\n', 'utf8');
  try {
    const baseUri = pathToFileURL(sampleFile).href;
    const upperUri = encodeDriveColon(baseUri, '%3A') + '#L10';
    const lowerColonUri = encodeDriveColon(baseUri, '%3a');
    const lowerDriveUri = baseUri.replace(/^file:\/\/\/([A-Za-z]):/, (_, drive) => `file:///${drive.toLowerCase()}%3a`);

    const infoUpper = fileActions.inspectLocalPath(upperUri);
    assert.equal(infoUpper.exists, true);
    assert.equal(infoUpper.path, sampleFile);

    const infoLowerColon = fileActions.inspectLocalPath(lowerColonUri);
    assert.equal(infoLowerColon.exists, true);
    assert.equal(infoLowerColon.path, sampleFile);

    const infoLowerDrive = fileActions.inspectLocalPath(lowerDriveUri);
    assert.equal(infoLowerDrive.exists, true);
    assert.equal(infoLowerDrive.path.toLowerCase(), sampleFile.toLowerCase());

    // Raw leading-slash drive path (/c:/Users/...) resolves to the same existing file
    const slashPath = '/' + sampleFile.replace(/\\/g, '/');
    const infoSlash = fileActions.inspectLocalPath(slashPath);
    assert.equal(infoSlash.exists, true);
    assert.equal(infoSlash.path, sampleFile);

    // Reveal ("open containing folder") succeeds for the encoded URI instead of throwing File not found
    const revealCalls = [];
    const revealed = await fileActions.revealLocalFile(upperUri, {
      execFn: async (cmd, args, opts) => {
        revealCalls.push({ cmd, args, opts });
        return { stdout: '', stderr: '' };
      },
    });
    assert.equal(revealed.ok, true);
    assert.equal(revealed.path, sampleFile);
    assert.equal(revealCalls[0].cmd, 'explorer.exe');
    assert.deepEqual(revealCalls[0].args, [`/select,"${sampleFile}"`]);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
