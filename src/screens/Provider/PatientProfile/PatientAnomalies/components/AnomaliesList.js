import { View, Text } from 'react-native'
import React, { memo, useMemo,useRef,useEffect,useState } from 'react'
import { FlatGrid } from 'react-native-super-grid'
import GridItem from './AnomaliesListItem'
import LoadingShimmer from '../../../../../components/LoadingShimmer'
import { scale } from 'react-native-size-matters'
import { generateUniqueID } from '../../../../../model/Utils/IDGenerator'
import { OrientationListener } from '../../../../ScreenOrientations'
import { FlatList } from 'react-native-gesture-handler'

export default function AnomaliesGrid({props,filteredAnomaliesList,refreshingData,setIsrefreshing,loadingData}) {

  const [hasChangedOrientation,setOrientation] = useState(null)

  useEffect(()=>{
    const subscription =   OrientationListener(()=>{
      setOrientation(!hasChangedOrientation)
      })

      return ()=>{
        subscription.remove()
      }
  })

    const filteredAnomaliesListMemo = useMemo(()=>filteredAnomaliesList,[filteredAnomaliesList])
    const refreshingDataMemo = useMemo(()=>refreshingData,[refreshingData])
    const loadingDataMemo = useMemo(()=>loadingData,[loadingData])
    function NoAnomalies(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:scale(10),marginTop:"55%"}}>
              <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No Anomalies has been detected</Text>
              <Text style={{color:"grey",fontSize:scale(14),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>Healthy patient</Text>
             
          </View>
        )
      }
      const gridRef = useRef()



    function AnomaliesGrid(){


        return (
                    <FlatList
        data={filteredAnomaliesListMemo}
        refreshing={refreshingDataMemo}
        onRefresh={()=>{
            setIsrefreshing(true)
          }}
        ListEmptyComponent={loadingDataMemo === true?<LoadingShimmer/>:<NoAnomalies/>}

        renderItem={({ item,index,separators }) =>{
          
            return  <GridItem itemProps={item} props={props} key={index}/>

          
        }} 
        ref={gridRef}
        initialNumToRender={10}
        />
        )
    }
    const AnomaliesGridMemo = useMemo(()=>AnomaliesGrid,[loadingDataMemo])
  return (
    <AnomaliesGridMemo/>
  )
}