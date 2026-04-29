import React from 'react'
import { IPC_CHANNELS } from '@shared/ipc'
import type { ImportEntity } from '@shared/types'

const EXAMPLE_HEADERS: Record<ImportEntity, string[]> = {
    papers: ['paper_id', 'paper_name', 'paper_number', 'subject_id', 'subject_name', 'source_type', 'year', 'collection_name'],
    topics: ['topic_id', 'paper_number', 'subject_id', 'parent_topic_id', 'topic_name', 'topic_family', 'roi', 'rote_score'],
    source_documents: ['id', 'title', 'source_type', 'original_filename', 'status'],
    topic_nodes: ['id', 'topic_name', 'paper_number', 'topic_type', 'roi_score'],
    techniques: ['id', 'name', 'description', 'category'],
    questions: ['question_id', 'paper_id', 'paper_number', 'subject_id', 'year', 'source_type', 'collection_name', 'question_number', 'subquestion', 'topic_id', 'clean_latex', 'tags'],
    drills: ['drill_id', 'parent_question_id', 'topic_id', 'paper_number', 'subject_id', 'drill_type', 'prompt_latex', 'answer_latex', 'tags'],
    drill_items: ['id', 'prompt', 'answer', 'drill_type', 'target_seconds'],
    derivations: ['id', 'title', 'final_form', 'skeleton_steps', 'topic_id'],
    attempts: ['id', 'question_id', 'mode', 'started_at', 'completed_at', 'score_raw'],
    error_tallies: ['error_id', 'question_id', 'attempt_id', 'topic_id', 'error_type', 'comment', 'count', 'reattempt_due_at'],
    errors: ['id', 'question_id', 'error_type', 'severity', 'root_cause', 'fix_action', 'retest_due_at'],
    materials: ['material_id', 'title', 'material_type', 'file_path', 'url', 'paper_number', 'subject_id', 'topic_id', 'question_id', 'tags'],
    materials_manifest: ['id', 'title', 'original_filename', 'mime_type', 'stored_path', 'hash']
}

function buildExplanation(entity: ImportEntity) {
    const headers = EXAMPLE_HEADERS[entity] || []
    return [
        `Import Explanation - ${entity}`,
        '',
        'What this import does:',
        '- Inserts or updates records into the workspace database for the selected entity.',
        '- A pre-import snapshot is created when available; duplicates are detected and handled per import options.',
        '',
        'Expected CSV headers (order not enforced):',
        `- ${headers.join(', ')}`,
        '',
        'Quick guide / best practices:',
        '- Paste or choose a CSV matching the headers above. Use ID when updating existing records; omit IDs to create new records.',
        "- For list fields (tags) use semicolon-separated values (e.g. 'topicA;topicB').",
        "- Ensure numeric fields like 'year' or 'estimated_minutes' are numeric.",
        "- The app will validate rows and mark rows as Valid / Warning / Invalid / Duplicate.",
        '',
        'Examples:',
        '- Single question row example: P2,2021,2,3,a,"Solve for x...","Mechanics;Statics",Tech-FBD,2,15',
        '',
        'After import:',
        '- Valid rows are inserted inside transactions.',
        '- Invalid rows are recorded in an import report and can be triaged from Inbox / Triage.',
        '- Attachments (for materials) are copied into the workspace `materials/` folder.',
        '',
        'Schema reference:',
        '- See the app types in the shared types file for field names and types.',
        '',
        'Paste this into an LLM prompt to generate a helpful AI explanation or transformation.'
    ].join('\n')
}

export default function AiExplainCopy({ entity, label }: { entity: ImportEntity; label?: string }) {
    const copyText = async (text: string) => {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text)
                return true
            }
        } catch (e) {
            // ignore and fall back to IPC
        }

        // Fallback to main-process clipboard via IPC
        try {
            await window.schols.invoke(IPC_CHANNELS.tools.copyToClipboard, { text })
            return true
        } catch (err) {
            return false
        }
    }

    const handleCopy = async () => {
        const text = buildExplanation(entity)
        const ok = await copyText(text)
        // lightweight feedback
        window.alert((label ?? 'Import schema') + (ok ? ' copied to clipboard' : ' failed to copy'))
    }

    return (
        <button type="button" className="button-ghost ml-2 text-xs" onClick={handleCopy} title="Copy import schema and guide to clipboard">
            {label ?? 'AI Explain'}
        </button>
    )
}
