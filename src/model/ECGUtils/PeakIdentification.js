import  slayer  from 'slayer';

export const findECGSignal = (ecgList = [])=>{

    
    slayer({minPeakHeight: 1500})
    .y(item=>item.y)
    .x(item=>item.x)
    .from(ecgList)
    .then((spikes,)=>{

    })

}