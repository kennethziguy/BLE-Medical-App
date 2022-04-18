import { View, Text,SafeAreaView, Dimensions,Animated, InteractionManager } from 'react-native'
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
  const {item:AnomalyItemData} = props.route.params;

    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const [anomalyArray,setAnomanlyArray] =  useState([])
   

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

      useEffect(()=>{
       const interactionPromise =  InteractionManager.runAfterInteractions(()=>{
          setAnomanlyArray(AnomalyItemData.getAllDataPoints())

          return ()=>interactionPromise.done()
        })
      },[])

  return ( 
    <View style={{flex:1,backgroundColor:"black"}}>
    <SafeAreaView style={{flex:1}}>
  <ECGGraphHeader navigation={props.navigation}/>
  <Text style={[
    {fontSize:scale(12),color:"#BFBFBF",textAlign:"right",justifyContent:"center"},
    material.captionWhite
  ]}> {AnomalyItemData.getLabelDateTime()}</Text>

 
     
      
        
          <View style={{flex:1}}>
            <ECGPaperScale anomalySegementList={anomalyArray} type={AnomalyItemData.getLabel()}/>
          </View>
      
    
    </SafeAreaView>
  
</View>
  )
}
