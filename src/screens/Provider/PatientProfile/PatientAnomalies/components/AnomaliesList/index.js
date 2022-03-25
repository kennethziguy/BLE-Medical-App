import { View, Text, SectionList } from 'react-native'
import React, { memo, useMemo,useRef,useEffect,useState } from 'react'
import { FlatGrid } from 'react-native-super-grid'
import GridItem from '../AnomaliesListItem'
import LoadingShimmer from '../../../../../../components/LoadingShimmer'
import { scale } from 'react-native-size-matters'
import { generateUniqueID } from '../../../../../../model/Utils/IDGenerator'
import { OrientationListener } from '../../../../../ScreenOrientations'
import { FlatList } from 'react-native-gesture-handler'
import { convertDataToSectionList } from './controller'

export default function AnomaliesGrid({props,filteredAnomaliesList,refreshingData,setIsrefreshing,loadingData}) {

  const [hasChangedOrientation,setOrientation] = useState(null)
  const [data,setData] = useState([])

  useEffect(()=>{
    const subscription =   OrientationListener(()=>{
      setOrientation(!hasChangedOrientation)
      })

      return ()=>{
        subscription.remove()
      }
  })

  useEffect(()=>{
    const sectionListData = convertDataToSectionList(filteredAnomaliesList)
    setData(sectionListData)
  },[filteredAnomaliesList])

   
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
                    <SectionList
        sections={data}
        refreshing={refreshingData}
        onRefresh={()=>{
            setIsrefreshing(true)
          }}
        ListEmptyComponent={loadingData === true?<LoadingShimmer/>:<NoAnomalies/>}
       
        keyExtractor={(item, index) => `${item}` + index}

        renderItem={({ item,index }) =>{
          return <GridItem itemProps={item} props={props} key={index} index={index}/>
        }}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={{color:'white',fontSize:scale(18),fontWeight:'bold',opacity:0.7}}>{title}</Text>
        )}
        ref={gridRef}
        initialNumToRender={10}
        />
        )
    }
  return (
    <AnomaliesGrid/>
  )
}