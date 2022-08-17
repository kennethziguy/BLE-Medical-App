import { View, Text,TouchableOpacity } from 'react-native'
import React from 'react'
import {Divider,Overlay,Button,} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import { Modal } from 'native-base';

export default  function HelpMessage({isVisible,setIsVisible}){
  
    return (
        <Modal isOpen={isVisible} onClose={()=>setIsVisible(false)} 
                style={{backgroundColor:"#D9D9D9",height:'50%',width:'90%',alignSelf:'center',top:'20%'}}>
            <View style={{margin:scale(10),alignSelf:'center'}}> 
                <Text style={{alignSelf:"center",fontSize:scale(26),marginBottom:scale(20)}}>Help</Text>
                <Text style={{alignSelf:"center",fontSize:scale(18),marginBottom:scale(20)}}>NumberOne AI, Inc. takes customer support very seriously. If you have a question, please email us at shared@numberone.ai.</Text>
                <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"grey",width:scale(120), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                    shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                        shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                        onPress={()=>{setIsVisible(false)}}
                            title="OK"
                            titleStyle={{color:"black"}}
                            />
            </View>
        </Modal>
    )
}