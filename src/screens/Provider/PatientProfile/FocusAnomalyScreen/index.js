import { View, Text,SafeAreaView, Dimensions,Animated } from 'react-native'
import CentreAIBack from '../../../../components/CentreAIBack'
import React,{useEffect,useState,useRef} from 'react';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../../../../model/SignalComputation/BLESignalProcessingBridge'
import { PinchGestureHandler, } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { LineChart } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters';
import { chooseSignalComputation } from '../../../../redux/actions/SignalComputation/actions';
import ECGGraphHeader from '../../../../components/ECGGraphHeader';
import moment from 'moment';
import {  TouchableOpacity } from 'react-native-gesture-handler';
import PrevSequenceIcon from '../../../../components/PrevSequenceIcon'
import PrevPartIcon from '../../../../components/PrevPartIcon'
import NextPartIcon from '../../../../components/NextPartIcon';
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../../../ScreenOrientations';

 function FocusAnomalyScreen(props) {
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const {anamoly} = props.route.params;

    useEffect(() => {

        // console.log("biometricParts",biometricParts)
        const subscribe = props.navigation.addListener('focus', () => {
          
          LockOrientationInLandscape()     
        });
        
        const unsubscribe = props.navigation.addListener('blur', () => {
          LockOrientationToPortrait()
        })
        return()=>{
            subscribe;
            unsubscribe
        }
        },[props.navigation]);

        const {height,width} = Dimensions.get('screen');

        function processSignal(signal = []){
            // const start = new Date(sequencePart.start_time)
            // start.setSeconds(start.getSeconds() + 5)
            // const ehz = ECGUtils.estimate_hz(sequencePart.start_time,start.getTime(),signal.length)
            return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)
        
           }

  return ( 
    <View style={{flex:1,backgroundColor:"black"}}>
    <SafeAreaView style={{flex:1}}>
  <ECGGraphHeader navigation={props.navigation}/>
  <Text style={{fontSize:scale(26),color:"#8DC9AA",textAlign:"center",justifyContent:"center"}}>Label:  {anamoly.rhythm}</Text>

   <View style={{flexDirection:"row",justifyContent:"center",marginBottom:scale(8)}}>
   
   </View>
   <View style={{flex:2,}}>
      <View style={{flexDirection:"row",flex:1}}>
       <Text style={[
           {color:"white",textAlign:"center",justifyContent:"center",height:scale(30),marginTop:scale(80)},
           {transform: [{ rotate: '-90deg'}]}
          
       ]}>mVolts</Text>
       <PinchGestureHandler
       onGestureEvent={Animated.event(
             [
               {
                 nativeEvent: { scale: scaleGraph }
               }
             ],
             {
               useNativeDriver: true
             }
           )}
       onHandlerStateChange={(event)=>{
        
       }}
       >
          <Animated.ScrollView 
          horizontal={true}
          pinchGestureEnabled={true}
           showsHorizontalScrollIndicator={true}
           indicatorStyle='white'
           style={{
             transform:[{scale:scaleGraph,
              }],
             
           }}
          >
          <LineChart
                     style={{ alignSelf:"center",width:height * 1.6,borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white"}}
                     data={processSignal(anamoly.signal)}
                     svg={{ 
                         stroke: '#8DC9AA',
                         scale:0,
                         
                     }}
                   />
                      
          </Animated.ScrollView>
          </PinchGestureHandler>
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