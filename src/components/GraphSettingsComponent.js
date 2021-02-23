import React,{useState,useEffect} from 'react'
import { View, Text,Animated,ScrollView } from 'react-native'
import { Overlay,Slider,Button,Card } from 'react-native-elements';
import BLESampleRate from '../model/BLEUtils/BLESampleRate';
import {FilterECG} from "../model/ECGUtils/ECGFilters";
import * as ScreenOrientation from 'expo-screen-orientation';


export default function GraphSettingsComponent(props) {
    const [sampleRate,setSampleRate] = useState(BLESampleRate.getSampleRate())

   
     //Methods
     const toggleOverlay = () => {
        props.setVisible(!props.visible);
    };
    function SavitzkyGolayComponent(props){
        const [windowSize,setWindowSize] = useState(FilterECG.SavitzkyGolay_windowSize)
        const [derivative,setDerivative] = useState(FilterECG.SavitzkyGolay_derivative);
        const [polynomial,setPolynomial] = useState(FilterECG.SavitzkyGolay_polynomial);
        
        return(
            <Card containerStyle={{margin:5}}>
                <Card.Title style={{fontSize:32}}>Savitzky-Golay Filter</Card.Title>
                  
                <View style={{flex:1,margin:2}}>
                    <Text>window size: {windowSize}</Text>
                    <Slider
                        
                        minimumValue={1}
                        maximumValue={37}
                        style={{margin:5}}
                        step={2}
                        value={windowSize}
                        onValueChange={(value) =>{
                            if(value > polynomial){
                                FilterECG.SavitzkyGolay_windowSize = value;
                                setWindowSize(value)
                            }else{
                                alert("The window size must be greater than the polynomial")
                            }
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>derivative: {derivative}</Text>
                    <Slider
                        
                        minimumValue={0}
                        style={{margin:5}}
                        step={1}
                        maximumValue={20}
                        value={derivative}
                        onValueChange={(value) =>{
                        FilterECG.SavitzkyGolay_derivative = value;
                        setDerivative(value)
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>polynomial: {polynomial}</Text>
                    <Slider  
                        minimumValue={0}
                        style={{margin:5}}
                        step={1}
                        maximumValue={10}
                        value={polynomial}
                        onValueChange={(value) =>{
                            if(value < windowSize ){
                                FilterECG.SavitzkyGolay_polynomial = value;
                            setPolynomial(value)
                            }else{
                                alert("The window size must be greater than the polynomial")
                            }
                            
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
            </Card>
        )
    }
   
    return (
        <Overlay  isVisible={props.visible} 
        onBackdropPress={toggleOverlay} 
        style={{flex:1}}
        fullScreen={true}>
                <ScrollView style={{width:"100%",height:"100%"}}>
                  <Text style={{width:"30%",textAlign:"center",fontWeight:"bold",fontSize:18}}>Choose your settings</Text>

                  <SavitzkyGolayComponent/>

                  <Card containerStyle={{margin:5}}>
                    <Card.Title style={{fontSize:32}}>Sample rate</Card.Title>
                    <Text style={{fontSize:24,width:"100%",textAlign:"center",margin:5}}>{sampleRate} seconds</Text>
                    <Slider
                            maximumValue={5}
                            minimumValue={0}
                            style={{margin:5}}
                            step={0.5}
                            value={sampleRate}
                            onValueChange={(value) =>{
                                setSampleRate(value);
                            }}
                            thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                            thumbProps={{
                            Component: Animated.Image,
                            source: {
                                uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                            },
                            }}   
                     />
                  </Card>

                  <Button
                    title="Done"
                    containerStyle={{width:100,alignSelf:"center",margin:5}}
                    onPress={()=>{
                    BLESampleRate.setSampleRate(sampleRate);   
                      props.setVisible(!props.visible)    
                    }}
                  />
                  
                </ScrollView>
            </Overlay>
    )
}
