import { supabase } from './supabase'

// Content types used in content_reports.content_type, mapped to their tables
export const CONTENT_TABLES = {
  review: 'reviews',
  broker_review: 'broker_reviews',
  community_post: 'community_posts'
}

export const REPORT_REASONS = [
  'Offensive or abusive language',
  'Harassment or threats',
  'Sexually explicit content',
  'Spam or scam',
  'False or misleading information',
  'Other'
]

// Slurs, sexually explicit terms and violent threats. Matched on word
// boundaries so ordinary words that merely contain one of these don't trip it.
const OBJECTIONABLE_TERMS = [
  // slurs / hate
  'nigger', 'nigga', 'faggot', 'fag', 'dyke', 'tranny', 'retard', 'retarded',
  'spic', 'wetback', 'beaner', 'chink', 'gook', 'kike', 'towelhead', 'raghead',
  'coon', 'paki',
  // explicit
  'fuck', 'fucker', 'fucking', 'fucked', 'motherfucker', 'motherfucking',
  'cunt', 'cock', 'cocksucker', 'dickhead', 'pussy', 'whore', 'slut',
  'bitch', 'asshole', 'blowjob', 'handjob', 'jerkoff', 'cum', 'porn', 'porno',
  'dildo', 'anal', 'tits', 'titties', 'boobs', 'penis', 'vagina', 'nude', 'nudes',
  // violent
  'rape', 'raped', 'rapist', 'kys', 'murder you', 'kill you', 'kill yourself',
  'kill your', 'kill him', 'kill her', 'kill them', 'shoot you', 'shoot him',
  'shoot her', 'shoot them', 'stab you', 'lynch', 'behead'
]

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const OBJECTIONABLE_REGEX = new RegExp(
  '\\b(?:' + OBJECTIONABLE_TERMS.map(t => escapeRegex(t).replace(/ /g, '\\s+')).join('|') + ')(?:s|es)?\\b',
  'i'
)

// Undo common character swaps (b1tch, wh0re, $lut) before matching
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' }
const normalize = (text) => text.toLowerCase().replace(/[013457@$!]/g, c => LEET[c])

export function containsObjectionable(text) {
  if (!text || typeof text !== 'string') return false
  return OBJECTIONABLE_REGEX.test(text) || OBJECTIONABLE_REGEX.test(normalize(text))
}

const currentUserId = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.user?.id || null
}

// File a report for the developer to review (shows up in Admin > Content Reports)
export async function reportContent({ contentType, contentId, contentOwnerId, contentText, reason }) {
  const reporterId = await currentUserId()
  if (!reporterId) return { error: new Error('Sign in to report content') }
  const { error } = await supabase.from('content_reports').insert({
    reporter_id: reporterId,
    content_type: contentType,
    content_id: contentId ? String(contentId) : null,
    content_owner_id: contentOwnerId || null,
    content_text: contentText ? String(contentText).slice(0, 1000) : null,
    reason: reason || 'Not specified'
  })
  return { error }
}

// Block a user for the signed-in user, and notify the developer via a report
export async function blockUser({ blockedId, contentType, contentId, contentText }) {
  const blockerId = await currentUserId()
  if (!blockerId) return { error: new Error('Sign in to block users') }
  if (!blockedId) return { error: new Error('This user cannot be blocked') }
  if (blockedId === blockerId) return { error: new Error('You cannot block yourself') }

  const { error } = await supabase.from('blocked_users').upsert(
    { blocker_id: blockerId, blocked_id: blockedId },
    { onConflict: 'blocker_id,blocked_id', ignoreDuplicates: true }
  )
  if (error) return { error }

  // The block itself already succeeded, so a failed report doesn't undo it
  await reportContent({
    contentType,
    contentId,
    contentOwnerId: blockedId,
    contentText,
    reason: 'User blocked'
  })
  return { error: null }
}

// Ids of every user the given user has blocked
export async function fetchBlockedIds(user) {
  if (!user) return new Set()
  const { data } = await supabase
    .from('blocked_users')
    .select('blocked_id')
    .eq('blocker_id', user.id)
  return new Set((data || []).map(b => b.blocked_id))
}
