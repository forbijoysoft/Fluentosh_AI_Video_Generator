import React from 'react'
import {registerRoot,Composition} from 'remotion'
import Quiz from './Quiz'
import {sample,fps} from './model.mjs'
registerRoot(()=> <Composition id="Quiz" component={Quiz} width={1080} height={1920} fps={fps} durationInFrames={450} defaultProps={{q:sample}} calculateMetadata={({props})=>({durationInFrames:props.q.seconds*fps})}/>)
