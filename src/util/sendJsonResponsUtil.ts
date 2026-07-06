import { Response } from "express";
import { SendJsonResponse } from "../types/sendJsonResponse";

export class HttpResponseDispatcher {

     public static dispatchJsonResponse <T> (response: Response, status: number, message: string, data: T | {}, errors: T | string | {}): void {
          let sendJsonResponse: SendJsonResponse<T>

          if (status >= 200 && status <= 299) {
               sendJsonResponse = {
                    success: true,
                    message: message,
                    data: data,
                    errors: errors
               }
          } else {
               sendJsonResponse = {
                    success: false,
                    message: message,
                    errors: errors,
                    data: data
               }
          }

          response.status(status).json(sendJsonResponse);
     }

}