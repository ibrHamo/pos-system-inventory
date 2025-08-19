export const headers = jest.fn().mockReturnValue(new Headers())
export const cookies = jest.fn().mockReturnValue({
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn()
})

export class NextResponse {
  static json(body: any, init?: ResponseInit) {
    const response = new Response(JSON.stringify(body), {
      ...init,
      headers: {
        'content-type': 'application/json',
        ...(init?.headers || {})
      }
    })
    
    Object.defineProperty(response, 'json', {
      value: async () => body
    })

    Object.defineProperty(response, 'status', {
      value: init?.status || 200
    })

    Object.defineProperty(response, 'cookies', {
      value: {
        set: jest.fn(),
        get: jest.fn(),
        delete: jest.fn()
      }
    })

    return response as NextResponse
  }
}

export const revalidatePath = jest.fn()
export const revalidateTag = jest.fn()
