// Short-lived process so the writing model leaves RAM before speech and rendering.
import {env,pipeline} from '@huggingface/transformers'
import path from 'node:path'

env.allowRemoteModels=false
env.localModelPath=path.resolve('models')+path.sep
const write=await pipeline('text-generation','writer',{device:'cpu',dtype:'q4'})

const request=JSON.parse(process.env.FLUENTOSH_LESSON)
const {dialogue,level,instruction}=request
const example=dialogue
 ? 'A: Excuse me, how much is this shirt?\nB: It’s twelve dollars.\nA: Can I try it on?\nB: Of course. The fitting room is over there.'
 : 'Today’s phrase is “give up”.\nIt means to stop trying.\nFor example, “This is hard, but I won’t give up.”\nNow try using “give up” in a sentence.'
const rules=dialogue
 ? 'Write a natural English conversation with exactly four short lines. Only two speakers, A and B. Alternate A: and B: on separate lines. No title, directions or explanation.'
 : 'Write four short sentences of spoken English for one English teacher. Teach the requested topic clearly with a useful example. Put one sentence on each line. No headings, speaker names, lists, stage directions or markdown.'
const messages=[
 {role:'system',content:rules+' Use simple words for a '+level+' learner. Keep each line under 14 words.'},
 {role:'user',content:dialogue?'Buying a shirt':'Teach the phrase give up.'},
 {role:'assistant',content:example},
 {role:'user',content:instruction+'\n'+(dialogue?'Write exactly 4 turns, two turns for each speaker.':'Give two short, complete example sentences. Explain the meaning in simple English.')}
]
const [result]=await write(messages,{max_new_tokens:115,do_sample:false,return_full_text:false,repetition_penalty:1.16,no_repeat_ngram_size:6})
const generated=result.generated_text
const text=typeof generated==='string'?generated:generated.at(-1).content
console.log(JSON.stringify({text}))
