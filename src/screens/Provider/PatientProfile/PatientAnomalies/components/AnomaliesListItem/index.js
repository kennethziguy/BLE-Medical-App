import { View, Text, Dimensions,StyleSheet } from 'react-native'
import React,{memo, useCallback, useEffect, useMemo, useRef, useState} from 'react'
import moment from 'moment'
import { ECGUtils } from '../../../../../../model/SignalComputation/utils'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { LineChart,Grid } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'
import { AnomalyItemData } from './AnomalyItemData'
import {Avatar} from 'react-native-elements'
import LabeledChart from '../LabeledChart.js'
export default function AnomalyItem({itemProps,props,selectedFilter,navigation,assID}) {

  const itemData = new AnomalyItemData(itemProps,assID)
  


    const labeledAnomaly = useMemo(()=>{
        return itemData.getFirstLabeledData()
      },[itemProps])

    
    
   
      
      function ReviewComponent(){
        return(
         <View style={{height:'15%',flexDirection:'row',width:'100%',}}>
             <Text numberOfLines={1} allowFontScaling={true} style={{color:'black',flex:1,fontWeight:'bold',paddingLeft:scale(10),fontSize:scale(11),textAlign:'left'}}>{itemData.getLabelTime()}</Text>
            <Text style={{color:itemData.hasBeenReviewed() === 'Reviewed'?'#03A688':'black',fontWeight:'bold',fontStyle:'italic',fontSize:scale(14),flex:1,textAlign:'right',paddingRight:scale(10)}}>{itemData.hasBeenReviewed()}</Text>
         </View>

        )
      }
  
      function NotesItem(){
        



        return(
          <View style={{flexDirection:'row'}}>
            <View style={{flex:2}}></View>
              <TouchableOpacity style={{alignSelf:'flex-end',paddingLeft:'5%',paddingRight:"5%",}} onPress={()=>{
                props.navigation.navigate('EditNotesScreen',{
                  item:itemData
                })
              }}>
                <Avatar 
                source={require("../../../../../../assets/icons/item_notes.png")}
                containerStyle={{}}

                size='small'
                avatarStyle={{
                  resizeMode:'contain',
                  width:'80%',
                }}
            
              
              />    
          </TouchableOpacity>
          </View>
        )
      }
   
      function Item(){ 
          return (
           <View style={styles.cardItem}>
               <TouchableOpacity onPress={()=>{
                props.navigation.navigate('EditNotesScreen',{
                    item:itemData
                })
            }}  style={{height:'95%'}}>
                 <View style={{flexDirection:'column',}}>

                <LabeledChart label={itemData.getLabel()} labeledAnomalyData={itemData.getFirstLabeledData()} height={'85%'}/>
                <ReviewComponent/>
             </View>
            </TouchableOpacity>

           </View>
          )
      }

      const ItemCallback = useCallback(()=>{
        return <Item/>
      },[itemProps])

  return (
       <ItemCallback/> 
  )
}

const styles = StyleSheet.create({
  cardItem:{
    borderWidth:scale(3),
    borderRadius:scale(5),
    borderColor:'grey',
    marginTop:scale(10),
    marginBottom:scale(10),
    paddingBottom:scale(10),
    width:'100%',
    height:scale(170),
    backgroundColor:`#DBE2E9`,
    shadowRadius:scale(45),
  
  }
})