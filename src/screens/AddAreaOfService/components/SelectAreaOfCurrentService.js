import React,{useState,useEffect,memo,useRef,useCallback} from 'react'
import { View, Text,StyleSheet,FlatList } from 'react-native'
import { Button, Modal, Checkbox, VStack, Input, Icon, Box } from "native-base"
import { BlurView } from "@react-native-community/blur";
import { AreaOfService } from '../../../model/Utils/AreaOfService';
import { scale } from 'react-native-size-matters';
import { TouchableOpacity } from 'react-native-gesture-handler';
import PopupMenuList from './PopupMenuList';
import { ProviderAreaOfService } from '../containers/addAreaOfService';
import { useToast } from 'native-base';

export default function SelectAreaOfCurrentService(props) {

    console.log('///////////////////////////////////')
    const [open, setOpen] = useState(false);
    const searchBarRef = useRef(null)
    const toast= useToast()
   
      useEffect(()=>setOpen(props.openModal),[props.openModal])

      
  function popupMenuListMemoEquqlity(prev,next){
    return prev !== next
  }
     
      const PopupMenuListMemo = memo(PopupMenuList,popupMenuListMemoEquqlity)

      function Main(){
        return(
          <BlurView
                style={{height:'100%'}}
                blurType="dark"
                blurAmount={100}
                reducedTransparencyFallbackColor="dark">
                        <Modal isOpen={open} 
                        onClose={() => props.setOpenModal(false)} mt={12}  
                        avoidKeyboard={true}  
                        {...styles['top']}
                        overlayVisible={true} closeOnOverlayClick={false}  >
                    
                            <Modal.Content maxWidth="400px" height='50%' backgroundColor='rgba(5,8,16,255)' marginBottom='40%'>
                              
                                 
                                    <PopupMenuListMemo />
                                
                                <Modal.Footer>
                                    <Button.Group variant="ghost" space={2}>
                                    
                                    <Button
                                        onPress={() => {
                                            if(ProviderAreaOfService.providerHasAreaOfServices() === true){
                                                props.setOpenModal(false)
                                            }else{
                                                toast.show({
                                                    title: "Choose your area of services!",
                                                    status:'info',
                                                    placement:'top'
                                                  })
                                            }
                                        }}
                                    >
                                        DONE
                                    </Button>
                                    </Button.Group>
                                </Modal.Footer>
                                </Modal.Content>
                    
                        </Modal>
                    </BlurView>
        )
      }

      const MainMemo = memo(Main)
    return (
       <>
            {open === true? <MainMemo/>:<></>
        }
       </>
    )
}

const styles = {
    popUpBackground:{
        backgroundColor:'rgba(251,41,58,255)',
    },
   
  }