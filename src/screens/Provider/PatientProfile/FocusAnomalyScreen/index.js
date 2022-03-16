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
import moment from 'moment';
import {  TouchableOpacity } from 'react-native-gesture-handler';
import PrevSequenceIcon from '../../../../components/PrevSequenceIcon'
import PrevPartIcon from '../../../../components/PrevPartIcon'
import NextPartIcon from '../../../../components/NextPartIcon';
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../../../ScreenOrientations';
import { mean, range } from 'mathjs';
import { G, Line } from 'react-native-svg'

const {height,width} = Dimensions.get('screen');

 function FocusAnomalyScreen(props) {
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    const [labelRange,setLabelRange] = useState([])
    const {anamoly} = props.route.params;
    useEffect(()=>{
      const range = get_pvc_pred_ranges(anamoly.signal,anamoly.pvc_pred)
      const labelList = anamoly.signal.map((v,i)=>getGraphLabel(range,i))
      console.log('labelList',anamoly.signal)
      setLabelRange(labelList) 

    },[props.signalType])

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

      

       const processSignal  = useCallback((signal = [])=>{
        
        return BLESignalProcessingBridge.getInstance().displayECGData(signal,333.333)
    
      },[anamoly.signal,props.signalType])
      
       const get_pvc_pred_ranges = useCallback( function get_pvc_pred_ranges(list = [],predictions = []){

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
        },[anamoly.signal,anamoly.pvc_pred])

        const getGraphLabel =   useCallback(function getGraphLabel(labelRange = [],index){
          let result = []
          for(let i = 0;i < labelRange.length;++i){
              const middlePoint = Math.ceil(mean([labelRange[i].max,labelRange[i].min ]))
              let middlePoints =  range(middlePoint,(middlePoint + labelRange[i].prediction.length) - 1,true )
              if(index >= labelRange[i].min && index <= labelRange[i].max ){
                if((index === labelRange[i].min || index === labelRange[i].max)){

                    result = '|'
                  }else if( middlePoints.toArray().includes(index) ) {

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
        },[labelRange])
          
          function getIndexGrid(index){
              if(index % 160 === 0){
                return 'EXTRA 1 SECOND'
              }else if(index % 32 === 0 && index % 160 !== 0){

                return 'EXTRA 100 MS'
              }else{
                return 'NONE'
              }
          }

          function CustomGrid ({ x, y, data, ticks }) { 
            return(
              <G>
                
                {// Horizontal grid
                ticks.map((v,tick) =>{
                  return tick % 5 === 0?<Line key={tick} x1={'0%'} x2={'100%'} y1={y(v)} y2={y(v)} stroke={'white'} strokeOpacity={0.2} strokeWidth={scale(3)}/>:
                  <Line key={tick} x1={'0%'} x2={'100%'} y1={y(v)} y2={y(v)} stroke={'white'} strokeOpacity={0.09} strokeWidth={scale(1)}/>

                }
                )}
                {// Vertical grid
              data.map((v, index) => {
                return getIndexGrid(index) === 'EXTRA 1 SECOND'?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'white'} strokeOpacity={0.2} strokeWidth={scale(3)} />:
                getIndexGrid(index) === 'EXTRA 100 MS'?<Line key={index} y1={'0%'} y2={'100%'} x1={x(index)} x2={x(index)} stroke={'white'} strokeOpacity={0.09} strokeWidth={scale(1)} />:<></>

                })}
            </G>
            )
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
                     style={{ alignSelf:"center",width:height * 4,height:'90%',borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white",alignSelf:"center"}}
                     data={processSignal(anamoly.signal)}
                     svg={{ 
                         stroke: '#8DC9AA',
                         scale:0,
                         strokeOpacity:10,
                         
                     }}
                     animate={false}
                     animationDuration={1000}
                     numberOfTicks={50}
                   >
                     <CustomGrid />
                    
                   
              </LineChart>
            <XAxis
                    style={{ marginHorizontal: scale(-10) }}
                    data={labelRange}
                    formatLabel={(value, index) => {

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