export const ShareECGSnapshot = (function(){
    var instance;


    function init(){

    let Ten_Seconds_Data = [];
    let timerState = 0;
    let sequence_id = null;
        return{
            update: (data = [])=>{

                if(timerState === 0 && Ten_Seconds_Data.length === 0){
                    setTimeout(()=>{
                        timerState = 1
                    },10000)
                }
            
                if(timerState === 1){
                    Ten_Seconds_Data.splice(0,data.length)
                    Ten_Seconds_Data.push(...data)
                }else{
                    Ten_Seconds_Data.push(... data)
                }
            
            },
            reset: ()=>{
                Ten_Seconds_Data.length = 0;
                 timerState = 0;
                 sequence_id = null;
    
            },
            get_current_10_sec_data:()=>{
                return Ten_Seconds_Data
            },
            setSequenceID:(id)=>{
                sequence_id = id
            },
            getSequenceID:()=>{
                return sequence_id
            }
        }

    }

    return{
      
        getInstance:()=>{
            if(!instance){
                instance = init()
            }

            return instance;
        }

    }


})()