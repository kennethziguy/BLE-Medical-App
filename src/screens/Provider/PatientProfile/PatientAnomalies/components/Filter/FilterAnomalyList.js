import moment from "moment";

export const FilterAnomalyList =(function(){
    let anomalyTypeFilter = null;
    let dateFilter = null;
    let timeFilter = null;
    let isReviewedFilter = null;

   

  

    function getTimeComparator(){
        const startDate = new Date(timeFilter);
        startDate.setSeconds(0)
        startDate.setMilliseconds(0)
        const endDay = new Date(startDate)
        endDay.setMinutes(0)
        endDay.setHours(endDay.getHours() + 1)
        return {
            startOfHour:startDate.getTime(),
            endOfHour:endDay.getTime()
        }
    } 


    function getStringDateTimeStamp(timeString){

        const dateArray =timeString.split(' ')
        const dateMinArray = dateArray[1].split(':')
        const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('MMMM DD YYYY, h:mm:ss a')
        const result =  Date.parse(itemDate)
        return result
      }

    return {
        filter:async (data = [])=>{
            let result = []
            if(`${anomalyTypeFilter}`.toLocaleLowerCase() === 'All'.toLocaleLowerCase() || anomalyTypeFilter === null){
                result = [...data]

            }else if(anomalyTypeFilter !== null){
                result =   data.filter((anomaly,index)=>{
                    let {label=null} = anomaly;

                    if(typeof label === 'string' && typeof anomalyTypeFilter === 'string' && label.toLocaleLowerCase()  === anomalyTypeFilter.toLocaleLowerCase() )
                        return true
                    else
                        return false
                })
            }
            if(isReviewedFilter !== null && isReviewedFilter.toLocaleLowerCase() !== 'All'.toLocaleLowerCase()){
                result =   result.filter((anomaly,index)=>{
                    let {prov_seen="Needs Review"} = anomaly;


                    if(typeof prov_seen === 'string' && typeof isReviewedFilter === 'string' && prov_seen.toLocaleLowerCase()  === isReviewedFilter.toLocaleLowerCase() )
                        return true
                    else
                        return false
                })
            }

            if(!isNaN(new Date(dateFilter).getTime()) && new Date(dateFilter).getTime()  > 0){

                result = result.filter((anomaly,index)=>{
                    const timestamp = getStringDateTimeStamp(anomaly.time)
                    const anomalyDate = moment(new Date(timestamp)).format('MMM DD YYYY')
                    const filterDate =  moment(new Date(dateFilter).getTime()).format('MMM DD YYYY')
                    if(filterDate === anomalyDate )
                        return true
                    else
                        return false

                })
            }


            if(!isNaN(new Date(timeFilter).getTime()) && new Date(timeFilter).getTime()  > 0 ){
                result = result.filter((anomaly,index)=>{

                    const timestamp = getStringDateTimeStamp(anomaly.time)
                    const anomalyHour = moment(new Date(timestamp)).format('HH:mm')

                    const timeComparator = getTimeComparator()
                    const timeComparatorStartHour = moment(new Date(timeComparator.startOfHour)).format('HH:mm')
                    const timeComparatorEndHour = moment(new Date(timeComparator.endOfHour)).format('HH:mm')

                  
                   
                    if(anomalyHour >= timeComparatorStartHour && anomalyHour < timeComparatorEndHour)
                         return true
                    else
                        return false
                })
            }
            

            return result
        },
        setAnomalyTypeFilter:(anomalyType)=>{
            anomalyTypeFilter = anomalyType
        },
        setDateFilter:(date)=>{
            dateFilter = date
        },
        setTimeFilter:(time)=>{

            timeFilter = time
        },
        setFilterReview:(review)=>{
            isReviewedFilter = review
        }
        ,
        getActiveFilter:()=>{
            let activeFilters = {};
          
             activeFilters['type'] = anomalyTypeFilter === null? 'ALL':anomalyTypeFilter;


            if(dateFilter !== null)
                activeFilters['date'] = dateFilter
            else
                delete activeFilters['date']

            if(timeFilter !== null)
                activeFilters['time'] = timeFilter
            else
                delete activeFilters['time']

            if(isReviewedFilter !== null)
                activeFilters['review'] = isReviewedFilter
            else
                delete activeFilters['review']

         return activeFilters
        }
    }
})()