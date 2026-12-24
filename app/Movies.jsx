import {useEffect,useState} from 'react'

export default function Movies(){
 const [items,set]=useState(null)
 const [error,warn]=useState(false)
 useEffect(()=>{
  fetch('/api/movie').then(r=>r.json()).then(set).catch(()=>warn(true))
 },[])
 if(error)return <section>Could not open the exports folder.</section>
 if(!items?.length)return <section>{items?'Generate your first video to see it here.':'Opening exports…'}</section>
 return <div className="movies">{items.map(({file,date,bytes})=>{
  const url='/api/movie?file='+file
  return <section key={file}>
   <video controls playsInline preload="metadata" src={url}/>
   <small>{new Date(date).toLocaleString()}</small>
   <a href={url} download={'Fluentosh-'+file}>Download MP4 · {(bytes/1048576).toFixed(1)} MB</a>
  </section>
 })}</div>
}
