import { View, Text,SafeAreaView, Dimensions,Animated } from 'react-native'
import CentreAIBack from '../../../../components/CentreAIBack'
import React,{useEffect,useState,useRef} from 'react';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../../../../model/SignalComputation/BLESignalProcessingBridge'
import { PinchGestureHandler, } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { LineChart,XAxis,AreaChart } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters';
import { chooseSignalComputation } from '../../../../redux/actions/SignalComputation/actions';
import ECGGraphHeader from '../../../../components/ECGGraphHeader';
import moment from 'moment';
import {  TouchableOpacity } from 'react-native-gesture-handler';
import PrevSequenceIcon from '../../../../components/PrevSequenceIcon'
import PrevPartIcon from '../../../../components/PrevPartIcon'
import NextPartIcon from '../../../../components/NextPartIcon';
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../../../ScreenOrientations';
import { mean, range } from 'mathjs';

const {height,width} = Dimensions.get('screen');

 function FocusAnomalyScreen(props) {
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const [labelRange,setLabelRange] = useState([])
    const {anamoly} = props.route.params;
    useEffect(()=>{
      const range = get_pvc_pred_ranges(anamoly.signal,anamoly.pvc_pred)
      const labelList = anamoly.signal.map((v,i)=>getGraphLabel(range,i))
      console.log('labelList',anamoly.signal.length)
      setLabelRange(labelList) 

    },[props.signalType])

    useEffect(() => {

        // console.log("biometricParts",biometricParts)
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

      

        function processSignal(signal = []){
        
            return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)
        
          }
        function get_pvc_pred_ranges(list = [],predictions = []){

          const numberOfPointsPerLabels = Math.ceil(list.length/predictions.length)
          let min = 0;
          let max = numberOfPointsPerLabels - 1;
          const result = [];
           for(let i=0; i < predictions.length; i++){
                result.push({
                  min:min,
                  max:max,
                  prediction: predictions[i]
                })
                min = max + 1;
                max = min + numberOfPointsPerLabels
            }
              return result;
          }

          function getGraphLabel(labelRange,index){
            let result = []
            for(let i = 0;i < labelRange.length;++i){
                const middlePoint = Math.ceil(mean([labelRange[i].max,labelRange[i].min ]))
                let middlePoints =  range(middlePoint,(middlePoint + labelRange[i].prediction.length) - 1,true )
                // console.log(i)
                if(index >= labelRange[i].min && index <= labelRange[i].max ){
                  if((index === labelRange[i].min || index === labelRange[i].max)){

                      result = '|'
                    }else if( middlePoints.toArray().includes(index) ) {
                      // console.log(`i:${i},index:${index},max:${labelRange[i].max},min:${labelRange[i].min},middlePoint:${middlePoint},middlePoints:${middlePoints},result:${result}`)

                      result =  middlePoint === index?labelRange[i].prediction:null;
                  }else {
                    result = null
                  }

                return result
                }else{
                  continue;
                }
               

            }
            return result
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
            <View style={{flex:1}}>
            <LineChart
                     style={{ alignSelf:"center",width:height * 2.5,height:'90%',borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white",alignSelf:"center"}}
                     data={processSignal(anamoly.signal)}
                     svg={{ 
                         stroke: '#8DC9AA',
                         scale:0,
                     }}
                     
                   />
            <XAxis
                    style={{ marginHorizontal: scale(-10) }}
                    data={labelRange}
                    formatLabel={(value, index) => {
                      // console.log(index)

                     return labelRange[value]
                    }}
                    
                    contentInset={{ left: scale(12), right: scale(0) }}
                    svg={{ fontSize: scale(12), fill: '#E3A69F',fillOpacity:1,fontWeight:'700' }}

                />
            </View>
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