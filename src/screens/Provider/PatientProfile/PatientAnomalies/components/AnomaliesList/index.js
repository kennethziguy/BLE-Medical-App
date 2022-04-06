import { View, Text, SectionList } from 'react-native'
import React, { memo, useMemo,useRef,useEffect,useState, useCallback } from 'react'
import { FlatGrid } from 'react-native-super-grid'
import LoadingShimmer from '../../../../../../components/LoadingShimmer'
import { scale } from 'react-native-size-matters'
import { generateUniqueID } from '../../../../../../model/Utils/IDGenerator'
import { convertDataToSectionList } from './controller'
import AnomalyListItem from '../AnomaliesListItem'

export default function AnomaliesSectionList({props,filteredAnomaliesList,refreshingData,setIsrefreshing,loadingData,assID}) {

  const [data,setData] = useState([])



  useEffect(()=>{
    const sectionListData = convertDataToSectionList(filteredAnomaliesList)

    if(JSON.stringify(sectionListData) !== JSON.stringify(data))setData(sectionListData)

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


    const  AnomaliesGrid = useCallback(()=>{

        return (
          <View style={{flex:1}}>
               <SectionList
              sections={data}
              refreshing={refreshingData}
              onRefresh={()=>{
                  setIsrefreshing(true)
                  setData([])
                }}
              ListEmptyComponent={loadingData === true || refreshingData === true?<LoadingShimmer/>:<NoAnomalies/>}
            stickyHeaderIndices={[1]}
            stickySectionHeadersEnabled={true}
            
              keyExtractor={(item, index) => `${item}` + index}

              renderItem={({ item,index }) =>{
                return <AnomalyListItem itemProps={item} props={props} key={index} index={index} assID={assID}/>
              }}
              renderSectionHeader={({ section: { title } }) => (
                <Text style={{color:'white',backgroundColor:'black',fontSize:scale(14),fontWeight:'bold',textAlign:'right',paddingBottom:'2%',paddingRight:'3%'}}>{title}</Text>
              )}
              ref={gridRef}
              initialNumToRender={10}
              />
          </View>
        )
    },[data])
  return (
    <AnomaliesGrid/>
  )
}