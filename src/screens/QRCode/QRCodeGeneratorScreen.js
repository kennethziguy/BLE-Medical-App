import React,{useState,useEffect} from 'react'
import { View, Image,TouchableOpacity,Text,TextInput } from 'react-native'
import {Divider,Overlay,Button} from 'react-native-elements'
import RNQRGenerator from 'rn-qr-generator';
import { get_invite_token } from '../../apis/authentication/authentication';
import { MainUserManagement } from '../../model/UserManagement/MainUserManagement';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {connect} from 'react-redux'
import { scale } from 'react-native-size-matters';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native';
import { KeyboardAvoidingView } from 'react-native';

 function QRCodeGeneratorScreen(props) {
    const [inviteToken, setInviteToken] = useState(props.route.params.invite_token);
    const [qrCode,setQRCode] = useState('')
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))


    useEffect(()=>{
       
            RNQRGenerator.generate({
                value: props.route.params.invite_token,
                height: scale(1000),
                width: scale(1000),
                })
                .then(response => {
                    const { uri, width, height, base64 } = response;
                    console.log("invite token response",response)
                    setQRCode(uri);
                })
                .catch(error => {
                    console.log('Cannot create QR code', error);
                    setQRCode(false)
                });
        
    },[props.navigation,inviteToken])

   
    return (
        <View style={{flex:1,backgroundColor:"black"}}>
           <SafeAreaView style={{flex:1}}>
                
                <ScrollView contentContainerStyle={{flex:1}}> 
                <KeyboardAvoidingView behavior="height" enabled={true} contentContainerStyle={{flex:1}}>

           <Text style={{color:"#8DC9AA",fontSize:scale(32),textAlign:"center",alignSelf:"center",marginTop:scale(10)}}>Registration Code</Text>
            <Text  style={{color:"white",fontSize:scale(18),textAlign:"center",alignSelf:"center"}}>Scan your registration code</Text>
            <Image
                style={{height:"60%",width:"90%",alignSelf:"center",marginTop:scale(10),marginBottom:scale(-5)}}
                source={{
                uri: qrCode,
                
                }}
               resizeMode="contain" 
            />
            <TextInput  style={{color:"black",padding:scale(10),backgroundColor:"white",fontSize:scale(18),textAlign:"center",alignSelf:"center"}} value={inviteToken} editable={true} selectTextOnFocus={true}/>
                <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#8DC9AA",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(20)}}
                title="New Code"
                titleStyle={{color:"black",fontSize:scale(16)}}
                    onPress={()=>{
                        const token = get_invite_token({session_token:props.token,requested_user_type:userManager.getUserType() === "Provider"? "patient":"provider"});
                    token.then((token)=>{
                        if(typeof token === "string"){
                            setInviteToken(token)
                        }else{
                            //No token generated
                        }
                    })
                    }}
                    />

            <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#E5E1E6",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(10)}}
                title="Done"
                titleStyle={{color:"black",fontSize:scale(16)}}
                    onPress={()=>props.navigation.goBack()}
                    />
                               </KeyboardAvoidingView>

           </ScrollView>
           </SafeAreaView>
        </View>
    )
}
const mapStateToProps  = state =>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
  })
  export default connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
  })(QRCodeGeneratorScreen)