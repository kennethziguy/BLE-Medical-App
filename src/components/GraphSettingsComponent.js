import React,{useState} from 'react'
import { View, Text,Animated } from 'react-native'
import { Overlay,Slider,Button } from 'react-native-elements';
import BLESampleRate from '../model/BLEUtils/BLESampleRate';

export default function GraphSettingsComponent(props) {
const [sampleRate,setSampleRate] = useState(BLESampleRate.getSampleRate())

     //Methods
     const toggleOverlay = () => {
        props.setVisible(!props.visible);
    };
    return (
        <Overlay  isVisible={props.visible} 
        onBackdropPress={toggleOverlay} 
        overlayStyle={{width:"70%",height:"70%"}}
        fullScreen={true}>
                <View style={{flex:1}}>
                  <Text style={{width:"30%",textAlign:"center"}}>Choose your sampling rate</Text>
                <Text style={{fontSize:62,width:"100%",textAlign:"center",margin:5}}>{sampleRate} seconds</Text>
                  <Slider
                    maximumValue={5}
                    minimumValue={0}
                    style={{margin:5}}
                    step={0.5}
                    value={sampleRate}
                    onValueChange={(value) =>{
                      setSampleRate(value)
                    }}
                    thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                    thumbProps={{
                      Component: Animated.Image,
                      source: {
                        uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                      },
                    }}
                    
                  />
                  <Button
                    title="Select"
                    containerStyle={{margin:24,marginLeft:100,marginRight:100,padding:10}}
                    onPress={()=>{
                      BLESampleRate.setSampleRate(sampleRate);
                      props.setVisible(!props.visible)    
                    }}
                  />
                  
                </View>
            </Overlay>
    )
}
