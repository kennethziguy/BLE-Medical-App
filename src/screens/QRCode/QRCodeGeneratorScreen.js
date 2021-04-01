import React,{useState,useEffect} from 'react'
import { View, Image,TouchableOpacity,Text } from 'react-native'
import {Divider,Overlay,Button} from 'react-native-elements'
import RNQRGenerator from 'rn-qr-generator';
import { get_invite_token } from '../../apis/authentication/authentication';
import { MainUserManagement } from '../../model/UserManagement/MainUserManagement';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {connect} from 'react-redux'

 function QRCodeGeneratorScreen(props) {
    const [inviteToken, setInviteToken] = useState(props.route.params.invite_token);
    const [qrCode,setQRCode] = useState('')
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))


    useEffect(()=>{
       
            RNQRGenerator.generate({
                value: props.route.params.invite_token,
                height: 1000,
                width: 1000,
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
            <Text style={{color:"#8DC9AA",fontSize:32,textAlign:"center",alignSelf:"center",marginTop:20}}>Registration Code</Text>
            <Text  style={{color:"white",fontSize:18,textAlign:"center",alignSelf:"center"}}>Scan your registration code</Text>
            <Image
                style={{height:"70%",width:"90%",alignSelf:"center",marginBottom:-50,marginTop:-10}}
                source={{
                uri: qrCode,
                }}
               resizeMode="contain" 
            />
                <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                shadowColor:"#000",shadowOffset:{width:0,height:2},
                shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                title="New Code"
                titleStyle={{color:"black"}}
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
                buttonStyle={{backgroundColor:"#E5E1E6",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                shadowColor:"#000",shadowOffset:{width:0,height:2},
                shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                title="Done"
                titleStyle={{color:"black"}}
                    onPress={()=>props.navigation.goBack()}
                    />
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