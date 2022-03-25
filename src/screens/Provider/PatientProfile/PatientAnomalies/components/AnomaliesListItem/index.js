import { View, Text, Dimensions } from 'react-native'
import React,{memo, useCallback, useEffect, useMemo, useState} from 'react'
import moment from 'moment'
import { ECGUtils } from '../../../../../../model/SignalComputation/utils'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { LineChart,Grid } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'
import { AnomalyItemData } from './AnomalyItemData'
import {Avatar} from 'react-native-elements'

export default function GridItem({itemProps,props,selectedFilter}) {
  const [itemData,setItemData] = useState(new AnomalyItemData(itemProps))

    const labeledAnomaly = useMemo(()=>{
        return itemData.getFirstLabeledData()
      },[itemProps])

      

      const generateColor = () => {
        const colors = ['#F2668B','#025E73','#011F26','#026873','#03A688','#593E25','#F2C12E','#024959']
      const min = 0;
      const max = colors.length - 1
      const random = Math.floor(Math.random() * (max - min + 1) ) + min
        return colors[random];
      };

      const backgroundColor = generateColor()
    
      function LabeledChart(){
        return(
          <LineChart
          style={{ height: '80%',paddingLeft:'3%',paddingRight:'3%',width: 0.95 * Dimensions.get('screen').width }}
          data={labeledAnomaly}
          svg={{ stroke: 'white' }}
          contentInset={{ top: 20, bottom: 20 }}
          key={JSON.stringify(itemProps.signal)}
      >
      <View style={{margin:'1%'}}>
        
         <Text style={{color:'white',fontWeight:'bold',fontSize:scale(12)}}>{itemData.getLabel()}</Text>
        

      </View>
      </LineChart>
        )
      }
      
      function ReviewComponent(){
        return(
         <View style={{height:'15%',flexDirection:'row',width:'100%',}}>
             <Text numberOfLines={1} allowFontScaling={true} style={{color:'white',flex:1,fontWeight:'bold',paddingLeft:scale(10),fontSize:scale(11),textAlign:'left'}}>{itemData.getLabelTime()}</Text>
            <Text style={{color:'white',fontWeight:'bold',fontStyle:'italic',fontSize:scale(14),flex:1,textAlign:'right',paddingRight:scale(10)}}>{itemData.hasBeenReviewed()}</Text>
         </View>

        )
      }
  
      function NotesItem(){
        return(
          <View style={{flexDirection:'row'}}>
            <View style={{flex:2}}></View>
              <TouchableOpacity style={{alignSelf:'flex-end',paddingLeft:'5%',paddingRight:"5%",}}>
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
           <View style={{borderWidth:scale(3),borderRadius:scale(5),borderColor:'grey',marginTop:scale(10),marginBottom:scale(10),width:'100%',height:scale(170),backgroundColor:`${backgroundColor}`}}>
               <TouchableOpacity onPress={()=>{
                props.navigation.navigate('FocusAnomalyScreen',{
                    anamoly:itemProps,
                    AnomalyItemData:itemData.getAllDataPoints()
                })
            }}  style={{height:'90%'}}>
                 <View style={{flexDirection:'column',}}>

                <LabeledChart/>
                <ReviewComponent/>
             </View>
            </TouchableOpacity>

            <NotesItem/>

           </View>
          )
      }


  return (
       <Item/> 
  )
}