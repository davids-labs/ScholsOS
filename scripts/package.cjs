const { spawnSync } = require('child_process')

function run(command, args) {
    const result = spawnSync(command, args, { stdio: 'inherit', shell: false })
    if (result.status !== 0) {
        process.exit(result.status ?? 1)
    }
}

run(process.execPath, ['scripts/build.cjs'])
run(process.execPath, ['scripts/remove-crossorigin.cjs'])
run('npx', ['electron-builder', ...(process.argv.includes('--dir') ? ['--dir'] : [])])
