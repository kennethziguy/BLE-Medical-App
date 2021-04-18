import React,{useState,useEffect} from 'react'
import { View, Text, 
    ScrollView,KeyboardAvoidingView,TouchableOpacity
} from 'react-native'
// import { TouchableOpacity } from 'react-native-gesture-handler';
import { Input,CheckBox,Overlay,Icon,Button } from 'react-native-elements';
import {BoxShadow} from 'react-native-shadow';
import * as AuthAPI from '../../apis/authentication/authentication'
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {USER_IS_PATIENT,USER_IS_PROVIDER} from '../../redux/actions/UserDataStorageActions/type'
import CentreAI from '../../components/CentreAI';
import  * as Permissions from 'expo-permissions';
import QRCodeScanner from 'react-native-qrcode-scanner';
import { RNCamera } from 'react-native-camera';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {connect} from 'react-redux'


function RegistrationScreen(props) {
    const [firstname,setFirstName] = useState('');
    const [lastname,setLastName] = useState('');
    const [email,setEmail] = useState('')
    const [pssword,setpssword] = useState('');
    const [psswordSecure,setPsswordSecure] = useState(true)
    const [repeatPsswordSecure,setRepeatPsswordSecure] = useState(true)
    const [repeat_password,setRepeat_password] = useState('')
    const [registrationCode,setRegistrationCode] = useState('');
    const [isPatient,setIsPatient] = useState(false)
    const [isProvider,setIsProvider] = useState(false)
    const [isLoading,setIsLoading] = useState(false)
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.CAMERA, { ask: false });
    const [isScanning,setIsScanning] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [registrationError,setRegistionError] = useState(false)
    const [consentScreenVisible, setConsentScreenVisible] = useState(false);
    const [hasUserConsent,setHasUserConsent] = useState(false)
    const shadowOpt = {
        width:304,
        height:47,
        color:"#000",
        border:3,
        radius:15,
        opacity:0.5,
        x:2,
        y:6,
        style:{marginVertical:5,alignSelf:"center",marginTop:15}
    }
  
    function validateEmail(email) {
        const re = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        return re.test(email);
      }
      function getUserType(){
          if(isPatient === true)
            return USER_IS_PATIENT;
          else if(isProvider === true)
            return USER_IS_PROVIDER;
      }

      
      function scanQRCode(){
        askForPermission().then(()=>{
            setIsScanning(true)

        })
      }



      // Components
      function ScanScreen(props)  {
          const [visible, setVisible] = useState(isScanning === true?true:false);
        //   console.log("props",props)
         

       function onSuccess(e){
            console.log('QR code scanned!', e)
            console.log('QR code scanned!', e.data)
            console.log('QR code scanned!', typeof e.data)
            setRegistrationCode(e.data)
            setTimeout(()=>props.setIsScanning(false),300)
            
        };
      
        const toggleOverlay = () => {
            setVisible(!visible);
          };
       
          return (
            <Overlay isVisible={visible} overlayStyle={{backgroundColor:"black"}} onBackdropPress={toggleOverlay} onRequestClose={()=>setIsScanning(false)} onDismiss={()=>setIsScanning(false)}>
                <View style={{flex:1}}>
                <>
                             <Text style={{textAlign:"center",alignSelf:"center",fontSize:32,color:"#8DC9AA",marginBottom:10}}>
                                Registration Code  
                            </Text>
                            <Text style={{textAlign:"center",alignSelf:"center",fontSize:16,color:"white",marginBottom:10}}>
                                Scan QR code with your provider for your registration code  
                            </Text>

                       </>
                <QRCodeScanner
                 
                    onRead={onSuccess}
                    flashMode={RNCamera.Constants.FlashMode.off}
                    containerStyle={{backgroundColor:"black"}}
                    showMarker={true}
                    cameraStyle={{backgroundColor:"#C4C4C4"}}
                    fadeIn={true}
                    reactivate={true}
                    markerStyle={{borderColor:"white"}}
                    checkAndroid6Permissions={true}
                    
                />
                </View>
            </Overlay>
            
          );
     
      };

      function ConsentComponent(){

        const toggleOverlay = () => {
          setConsentScreenVisible(false);
        };
        return (
        <Overlay isVisible={(consentScreenVisible === true && hasUserConsent === false) } onBackdropPress={toggleOverlay} overlayStyle={{backgroundColor:"white"}}>
          <View style={{margin:20,width:"70%",borderRadius:20}}>
          
            <Text style={{color:"black",alignContent:"center",alignSelf:"center",fontSize:29,fontWeight:"bold"}}>Data Sharing Consent</Text>
            <Text style={{color:"black",alignContent:"center",alignSelf:"center",fontSize:22,margin:20}}>
            NumberOne AI, Inc. needs consent to store your ECG data anonymously. Do you give your consent?
            </Text>

            <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:198.65, height:48.39,borderRadius:100,elevation:200,alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                    shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:10}}
                    title="Consent"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                      setHasUserConsent(true)
                    }}
                    />
            
          </View>
        </Overlay>
        )
      }
    return (
        <View style={{flex:1,backgroundColor:'#000000'}}>
            {isScanning === true ? <ScanScreen setIsScanning={setIsScanning} navigation = {props.navigation}/>: <></>}
                <ConsentComponent/>
            <KeyboardAvoidingView style={{flex:1}} behavior="height" enabled={true}>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} >

                   <CentreAI/>
                    <Text style={{color:"white",fontSize:21,textAlign:"center",marginTop:5}}>Registration</Text>
          
              <Text style={{fontSize:18,color:"white",padding:10}}>I am a:</Text>
            <View style={{flex:1,flexDirection:'row',justifyContent:"center",width:"100%",padding:5}}>
                <CheckBox
                title='Patient'
                checked={isPatient}
                containerStyle={{width:120,backgroundColor:"#000000",borderColor:'#000000'}}
                textStyle={{fontSize:18,color:isPatient===true?"#8DC9AA":"white"}}
                onPress={()=>{
                    if(isProvider === false)
                        setIsPatient(!isPatient)
                }}
                uncheckedIcon={<Icon type='MaterialIcons' name='radio-button-unchecked' color="#C4C4C4"/>}
                checkedIcon={<Icon type='MaterialIcons' name='check-circle-outline' color="#8DC9AA"/>}
                />
                <CheckBox
                title='Provider'
                checked={isProvider}
                containerStyle={{width:120,backgroundColor:"#000000",borderColor:'#000000'}}
                textStyle={{fontSize:18,color:"white"}}
                onPress={()=>{
                    if(isPatient === false)
                        setIsProvider(!isProvider)
                }}
                checkedColor="#8DC9AA"
                textStyle={{fontSize:18,color:isProvider===true?"#8DC9AA":"white"}}
                uncheckedIcon={<Icon type='MaterialIcons' name='radio-button-unchecked' color="#C4C4C4"/>}
                checkedIcon={<Icon type='MaterialIcons' name='check-circle-outline' color="#8DC9AA"/>}
                />
            </View>
            <Input
                placeholder={"First Name"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setFirstName(text)
                }}

                />
                <Input
                placeholder={"Last Name"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setLastName(text)
                }}
                />
                 <Input
                placeholder={"Email"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-5}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>{
                    setEmail(text)
                }}
                errorMessage={email.length === 0?"":validateEmail(email) === false?"Invalid email address":""}
                errorStyle={{fontSize:16}}
                />
                <Input
                placeholder={'Set Password'} 
                inputStyle={{color:"black",height:42}}
                onChangeText={(text)=>{
                    setpssword(text)
                }}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-5}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                rightIcon={
                    <TouchableOpacity onPress={()=>setPsswordSecure(!psswordSecure)}>
                        <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                    </TouchableOpacity>
                }
                errorMessage={pssword.length === 0? "":pssword.length < 6 ?"password must be at least 6 characters":pssword === repeat_password?'':"password must match"}
                errorStyle={{fontSize:16}}
                secureTextEntry={psswordSecure}
                />
                <Input
                placeholder={'Repeat Password'}
                errorMessage={repeat_password.length === 0?"":repeat_password.length<6?"password must be at least 6 characters":pssword === repeat_password?'':"password must match"}
                errorStyle={{fontSize:16}}
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-5}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                rightIcon={
                    <TouchableOpacity onPress={()=>setRepeatPsswordSecure(!repeatPsswordSecure)}>
                        <Text style={{fontSize:16,color:"#5DB075",paddingRight:16,}}>Show</Text>
                    </TouchableOpacity>
                }
                onChangeText={(text)=>{
                    setRepeat_password(text)
                }}
                secureTextEntry={repeatPsswordSecure}
                
                />
                <Input
                placeholder={"Registration Code"} 
                inputStyle={{color:"black",height:42}}
                containerStyle={{marginRight:2,marginLeft:2,marginBottom:-10}}
                inputContainerStyle={{paddingLeft:10,borderWidth:1,borderColor:"#BDBDBD",borderRadius:10,backgroundColor:"white"}}
                onChangeText={(text)=>setRegistrationCode(text)}
                value={typeof registrationCode === "string"?registrationCode:""}
                rightIcon={
                    <TouchableOpacity style={{marginRight:20}} onPress={()=>scanQRCode()}>
                        <Icon
                        name='qrcode'
                        type='antdesign'
                        color='grey'
                        />
                    </TouchableOpacity>
                }/>
               
                   {consentScreenVisible === false || hasUserConsent === false?
                    <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                       
                        buttonStyle={{backgroundColor:"#E3A69F",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                                shadowOpacity:0.1,shadowRadius:2 ,elevation:2}} 
                                onPress={()=>setConsentScreenVisible(!consentScreenVisible)}
                                title="Data Sharing Consent"
                                titleStyle={{color:"black"}}
                                />
                        
                    </BoxShadow>
                   : <BoxShadow setting={shadowOpt}>
                        <Button 
                        TouchableComponent={TouchableOpacity}
                       
                        buttonStyle={{backgroundColor:registrationError === false?"#8DC9AA":"#EA2F11",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                            shadowColor:"#000",shadowOffset:{width:0,height:2},
                                shadowOpacity:0.1,shadowRadius:2 ,elevation:2}} 
                                onPress={()=>{
                                                //implement it with the registration code 
                                            if(firstname.length > 0 && lastname.length > 0 
                                                && validateEmail(email) === true && pssword === repeat_password 
                                                && pssword.length >= 6 && repeat_password.length >= 6
                                                && registrationCode.length > 0 && typeof getUserType() === "string" && registrationError === false)
                                                {
                                                    
                                                    console.log("registering")  
                                                    AuthAPI.register({username:email,
                                                                      password:pssword,
                                                                      invite_token:registrationCode,
                                                                       user_type:getUserType(),
                                                                       user_profile:{
                                                                         first_name:firstname,
                                                                         last_name:lastname
                                                                      }
                                                            }).then((result)=>{
                                                                console.log("registration method",result)
                                                                if(result === true){
                                                                    props.navigation.goBack();
                                                                }else{
                                                                    setTimeout(()=>setRegistionError(false),1000);
                                                                    setRegistionError(true)
                                                                }
                                                            }).finally(()=>setIsLoading(false)) 
                                                            setIsLoading(true)                                                   
                                                }
                                                     
                                            }}
                                title={registrationError === false?"Register":"Registration Failed"}
                                titleStyle={{color:registrationError === false?"black":"white"}}
                                loading={isLoading}/>
                        
                    </BoxShadow>}
          </ScrollView> 
            </KeyboardAvoidingView>
            <NoInternetModal visible={props.hasInternet}/> 
        </View>
    )
}
const mapStateToProps = state =>({
    hasInternet: state.appStateObject.hasInternet
  })
export default connect(mapStateToProps,{update_internet_state})(RegistrationScreen)