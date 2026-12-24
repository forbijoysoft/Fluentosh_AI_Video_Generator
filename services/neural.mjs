import {existsSync} from 'node:fs'
export const voices=[
 ['Heart · US','Female','af_heart'],
 ['Emma · UK','Female','bf_emma'],
 ['Michael · US','Male','am_michael'],
 ['George · UK','Male','bm_george']
].map(([name,gender,id])=>({name,gender,id,engine:'Kokoro'}))

export function installed(){
 return existsSync('models/kokoro/onnx/model_quantized.onnx')?voices:[]
}
