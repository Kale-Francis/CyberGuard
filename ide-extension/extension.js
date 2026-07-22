const vscode = require('vscode');
const CyberGuard = require('@cyberguard/sdk');

// Diagnostics collection to show red squigglies
let diagnosticCollection;
let outputChannel;

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    console.log('CyberGuard Extension Initiated.');

    // 1. Initialize Outputs
    outputChannel = vscode.window.createOutputChannel("CyberGuard Security");
    diagnosticCollection = vscode.languages.createDiagnosticCollection('cyberguard');
    context.subscriptions.push(diagnosticCollection);
    context.subscriptions.push(outputChannel);

    // 2. Register Commands
    let scanCommand = vscode.commands.registerCommand('cyberguard.scanFile', () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            scanDocument(editor.document);
        }
    });

    let fixCommand = vscode.commands.registerCommand('cyberguard.fixIssues', () => {
        vscode.window.showInformationMessage('CyberGuard: Asking AI to patch vulnerabilities...');
        // Logic to apply code actions/edits would go here
    });

    context.subscriptions.push(scanCommand);
    context.subscriptions.push(fixCommand);

    // 3. Register Event Listeners (Scan on Save)
    vscode.workspace.onDidSaveTextDocument((document) => {
        if (shouldScan(document)) {
            scanDocument(document);
        }
    });

    vscode.workspace.onDidOpenTextDocument((document) => {
        if (shouldScan(document)) {
            scanDocument(document);
        }
    });

    // Check active editor on load
    if (vscode.window.activeTextEditor) {
        scanDocument(vscode.window.activeTextEditor.document);
    }
}

function shouldScan(document) {
    const supportedLangs = ['javascript', 'typescript', 'python', 'java', 'go'];
    return supportedLangs.includes(document.languageId);
}

async function scanDocument(document) {
    outputChannel.appendLine(`Scanning ${document.fileName}...`);

    // Get Config
    const config = vscode.workspace.getConfiguration('cyberguard');
    const apiKey = config.get('apiKey');

    if (!apiKey) {
        vscode.window.showWarningMessage('CyberGuard: API Key missing. Please configure in settings.');
        return;
    }

    try {
        const sdk = new CyberGuard(apiKey);
        const result = await sdk.analyze(document.getText(), document.languageId);

        // Map Results to VS Code Diagnostics
        const diagnostics = [];

        if (result.vulnerabilities) {
            result.vulnerabilities.forEach(vuln => {
                const range = document.lineAt(Math.max(0, vuln.line - 1)).range;

                const diagnostic = new vscode.Diagnostic(
                    range,
                    `[CyberGuard] ${vuln.description}`,
                    mapSeverity(vuln.severity)
                );

                diagnostic.source = 'CyberGuard AI';
                diagnostic.code = 'CG-101';
                diagnostics.push(diagnostic);
            });
        }

        diagnosticCollection.set(document.uri, diagnostics);

        if (diagnostics.length > 0) {
            outputChannel.appendLine(`❌ Found ${diagnostics.length} issues.`);
            vscode.window.setStatusBarMessage(`$(shield) CyberGuard: ${diagnostics.length} Issues`, 4000);
        } else {
            outputChannel.appendLine(`✅ File is clean.`);
            vscode.window.setStatusBarMessage(`$(check) CyberGuard: Secure`, 4000);
            diagnosticCollection.clear();
        }

    } catch (error) {
        outputChannel.appendLine(`Error: ${error.message}`);
        console.error(error);
    }
}

function mapSeverity(severity) {
    switch (severity?.toLowerCase()) {
        case 'critical': return vscode.DiagnosticSeverity.Error;
        case 'high': return vscode.DiagnosticSeverity.Error;
        case 'medium': return vscode.DiagnosticSeverity.Warning;
        case 'low': return vscode.DiagnosticSeverity.Information;
        default: return vscode.DiagnosticSeverity.Hint;
    }
}

function deactivate() { }

module.exports = {
    activate,
    deactivate
}
