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

const {height,width} = Dimensions.get('screen');

 function FocusAnomalyScreen(props) {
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

        useEffect(()=>{
          // AnomalyItemData.setHasBeenReviewed().then().catch()
        },[props.navigation])

      
       const processSignal  = useCallback((signal = [])=>{
        
        return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)
    
      },[props.route.params,props.signalType])
      
    

        
          
      

  return ( 
    <View style={{flex:1,backgroundColor:"black"}}>
    <SafeAreaView style={{flex:1}}>
  <ECGGraphHeader navigation={props.navigation}/>
  <Text style={{fontSize:scale(26),color:"#8DC9AA",textAlign:"center",justifyContent:"center"}}> {AnomalyItemData.getLabelDateTime()}</Text>

   <View style={{flexDirection:"row",justifyContent:"center",marginBottom:scale(8)}}>
   
   </View>
   <View style={{flex:2,}}>
      <View style={{flexDirection:"row",flex:1}}>
       <Text style={[
           {color:"white",textAlign:"center",justifyContent:"center",height:scale(30),marginTop:scale(80)},
           {transform: [{ rotate: '-90deg'}]}
          
       ]}>mVolts</Text>
      
        
            <GraphList data={AnomalyItemData.getAllDataPoints()}/>
      </View>
      <Text style={{color:"white",textAlign:"center",marginRight:scale(30),justifyContent:"flex-end"}}>Time(ms)</Text>
      
   </View>
    
    </SafeAreaView>
  
</View>
  )
}

const mapStateToProps = state =>({
    signalType:state.signalCompuationReducer.signalType

})

export default connect(mapStateToProps,{
    chooseSignalComputation
})(FocusAnomalyScreen)