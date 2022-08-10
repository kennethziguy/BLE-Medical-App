import { View, Text } from 'react-native'
import React,{useState,useEffect} from 'react'
import { scale } from 'react-native-size-matters';
import { TouchableOpacity } from 'react-native-gesture-handler'
import {Avatar,} from 'react-native-elements'
import ECGPaperScale from '../../../../../../../components/ECGPaperScale';
import ECGGraphHeader from '../../../../../../../components/ECGGraphHeader';

export default  function Graph({AnomalyItemData,navigation}){
    return(
      <View style={{backgroundColor:'black',height:scale(300)}}>

           <View style={{width:'100%',flexDirection:'row'}}>
                <Text style={{textAlign:'right',width:'100%',paddingRight:scale(10),color:'white',fontWeight:'bold',fontSize:scale(12),opacity:0.5,textDecorationLine:'underline'}}>{AnomalyItemData.hasBeenReviewed()}</Text>
             </View>

            <View style={{flexGrow:1,marginLeft:scale(5),marginRight:scale(5),marginBottom:scale(5),backgroundColor:'black'}}>

            <GridGraph AnomalyItemData={AnomalyItemData} navigation={navigation}/>

            </View>

      </View>
    )
  }
  function GridGraph({AnomalyItemData,navigation}){
    const [anomalyArray,setAnomanlyArray] =  useState([])
  
    useEffect(()=>{
      setAnomanlyArray(AnomalyItemData.getAllDataPoints())
    },[])
    
    return(
      <View style={{flex:2,}}>
      <View style={{flexDirection:"row",flex:1}}>
   
      
        
            <ECGPaperScale anomalySegementList={anomalyArray} type={AnomalyItemData.getLabel()}/>
      </View>
      <View style={{flexDirection:'row',justifyContent:'flex-end',marginTop:'-2%',position:'absolute',top:'85%',left:'90%'}}>
      <TouchableOpacity onPressOut={()=>  navigation.navigate('FocusAnomalyScreen',{
                      item:AnomalyItemData,
                  })} >
            <Avatar 
                    source={require("../../../../../../../assets/icons/expand.png")}
                    size='small'
                    avatarStyle={{
                    resizeMode:'contain', 
                    tintColor:'white',
                    opacity:0.8,
                  }}/>
          </TouchableOpacity>
      </View>
      
      
   </View>
    )
  }
