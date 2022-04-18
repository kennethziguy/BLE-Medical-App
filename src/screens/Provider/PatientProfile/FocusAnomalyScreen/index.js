import { View, Text,SafeAreaView, Dimensions,Animated } from 'react-native'
import CentreAIBack from '../../../../components/CentreAIBack'
import React,{useEffect,useState,useRef, useCallback, useMemo} from 'react';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../../../../model/SignalComputation/BLESignalProcessingBridge'
import { PinchGestureHandler, } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { LineChart,XAxis,AreaChart,Grid, YAxis } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters';
import { chooseSignalComputation } from '../../../../redux/actions/SignalComputation/actions';
import ECGGraphHeader from '../../../../components/ECGGraphHeader';
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../../../ScreenOrientations';
import { mean, range } from 'mathjs';
import CustomGrid from './components/CustomGrid';
import GraphList from './components/GraphList';
import ECGPaperScale from '../../../../components/ECGPaperScale';
import {material,} from 'react-native-typography'
const {height,width} = Dimensions.get('screen');

export default function FocusAnomalyScreen(props) {
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const {item:AnomalyItemData} = props.route.params;
   

    useEffect(() => {

        const subscribe = props.navigation.addListener('focus', () => {
         

          LockOrientationInLandscape();

        
             
        });
        
        const unsubscribe = props.navigation.addListener('blur', () => {
          LockOrientationToPortrait()
        })
        return()=>{
            subscribe;
            unsubscribe
        }
        },[props.navigation]);

       
   
      
      const {signal = []} = AnomalyItemData.getAllDataPoints()[0]

    

        
          
      

  return ( 
    <View style={{flex:1,backgroundColor:"black"}}>
    <SafeAreaView style={{flex:1}}>
  <ECGGraphHeader navigation={props.navigation}/>
  <Text style={[
    {fontSize:scale(12),color:"#BFBFBF",textAlign:"right",justifyContent:"center"},
    material.captionWhite
  ]}> {AnomalyItemData.getLabelDateTime()}</Text>

 
     
      
        
          <View style={{flex:1}}>
            <ECGPaperScale data={signal} anomalySegementList={AnomalyItemData.getAllDataPoints()} type={AnomalyItemData.getLabel()}/>
          </View>
      
    
    </SafeAreaView>
  
</View>
  )
}
