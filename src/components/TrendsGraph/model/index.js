const data = [

    {
        data: [
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100
            ],
        svg: { stroke: `#E3A69F`, strokeWidth: 2, },
    },
    {
        data: [
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100,
            Math.random() * 100
            ],
        svg: { stroke: `#8DC9AA`, strokeWidth: 2, },
    },
]
const NO_TRENDS = [0,0,0,0,0,0,0]
export class TrendsDataManager{

    #jsonTrends = {}
    constructor(trendsData = {}){
        if(trendsData){
        const {user_trends = {} } = trendsData

        this.#jsonTrends = user_trends
        }

    }

    getPVCCount(){
        const {pvc_count=[]} = this.#jsonTrends;
      
       const result =   {
        legend:"PVC",
        dataset:{
            data:   pvc_count.length > 0? pvc_count:NO_TRENDS,
            color: (opacity = 1) => `#00A1E0`, // optional
            strokeWidth: 2 // optional
        }
      }
        return result
    }
    getAFIBCount(){
        const {afib_seconds=[]} = this.#jsonTrends;
       
        const result =  {
            legend:"AFIB",
            dataset:{
                data:  afib_seconds.length> 0 ?afib_seconds:NO_TRENDS,
                color: (opacity = 1) => `#9C92B0`, // optional
                strokeWidth: 2 // optional
              }
        }
        return result
    }

   
}