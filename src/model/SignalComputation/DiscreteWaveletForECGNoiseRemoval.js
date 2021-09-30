import wt from "discrete-wavelets"
export const DiscreteWaveletForECGNoiseRemoval = {
    discreteNoiseCancellation:(signal = [])=>{
        var coeffs = wt.wavedec(signal, 'db9');


        const newCoefResult = coeffs.map((v,i)=>{
     
              if(i === 0 || i >= 4){
                 for(let n = 0; n < v.length; n++){
                     v[n] = 0
                 }
     
     
     
                 return v
             }
     
            
             
             return v
         })
    
    var reconstructedSignal = wt.waverec(newCoefResult, 'db9');
    return reconstructedSignal
    }
}