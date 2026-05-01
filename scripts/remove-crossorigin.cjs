const fs = require('fs')
const path = require('path')

const indexPath = path.resolve(__dirname, '..', 'dist', 'renderer', 'index.html')
if (!fs.existsSync(indexPath)) {
    console.error('index.html not found at', indexPath)
    process.exit(0)
}

let html = fs.readFileSync(indexPath, 'utf8')
// remove crossorigin attributes (both with and without value)
html = html.replace(/\s+crossorigin(=("[^"]*"|'[^']*'|[^\s>]+))?/gi, '')
fs.writeFileSync(indexPath, html, 'utf8')
console.log('Stripped crossorigin attributes from', indexPath)
